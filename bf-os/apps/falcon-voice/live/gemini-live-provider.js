'use strict';

const { EventEmitter } = require('events');

const DEFAULT_WS_ENDPOINT = 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent';

class GeminiLiveProvider extends EventEmitter {
  constructor(config = {}, options = {}) {
    super();
    this.config = {
      enabled: false,
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      ws_endpoint: DEFAULT_WS_ENDPOINT,
      input_mime_type: 'audio/pcm;rate=16000',
      response_modalities: ['AUDIO'],
      system_instruction: '',
      ...config,
    };

    this.env = options.env || process.env;
    this.WebSocket = options.WebSocket || null;
    this.socket = null;
    this.connected = false;
    this.setupComplete = false;
    this.pendingMessages = [];
  }

  async initialize() {
    // Keep async shape for compatibility with other providers.
    return true;
  }

  isConnected() {
    return this.connected && this.socket && this.socket.readyState === 1;
  }

  async connect() {
    if (this.isConnected()) {
      return true;
    }

    const apiKey = this._resolveApiKey();
    if (!apiKey) {
      const error = new Error('Gemini Live API key missing. Set GEMINI_API_KEY or GOOGLE_API_KEY.');
      error.code = 'GEMINI_API_KEY_MISSING';
      throw error;
    }

    const WebSocket = this._loadWebSocket();
    const wsUrl = this._buildUrl(apiKey);

    await new Promise((resolve, reject) => {
      const ws = new WebSocket(wsUrl, {
        headers: {
          'x-goog-api-key': apiKey,
        },
      });
      this.socket = ws;

      const onOpen = () => {
        this.connected = true;
        this._sendSetup();
        resolve();
      };

      const onError = (error) => {
        if (!this.connected) {
          reject(error);
          return;
        }
        this.emit('error', error);
      };

      const onClose = (code, reasonBuffer) => {
        this.connected = false;
        this.setupComplete = false;
        const reason = Buffer.isBuffer(reasonBuffer) ? reasonBuffer.toString('utf8') : String(reasonBuffer || '');
        this.emit('closed', { code, reason });
        if (code && code !== 1000) {
          const err = new Error(reason || `Gemini Live socket closed (${code})`);
          err.code = `WS_CLOSE_${code}`;
          this.emit('error', err);
        }
      };

      ws.on('open', onOpen);
      ws.on('error', onError);
      ws.on('close', onClose);
      ws.on('message', (raw) => this._handleMessage(raw));
    });

    return true;
  }

  async close() {
    if (!this.socket) {
      this.connected = false;
      this.setupComplete = false;
      return;
    }

    try {
      this.socket.close();
    } catch (_error) {
      // Ignore close errors.
    } finally {
      this.socket = null;
      this.connected = false;
      this.setupComplete = false;
    }
  }

  sendAudioChunk(buffer) {
    if (!this.isConnected()) {
      return false;
    }
    if (!Buffer.isBuffer(buffer) || buffer.length === 0) {
      return false;
    }

    this._sendJson({
      realtimeInput: {
        // `audio` is the current field; `mediaChunks` is deprecated in Live API.
        audio: {
          mimeType: String(this.config.input_mime_type || 'audio/pcm;rate=16000'),
          data: buffer.toString('base64'),
        },
      },
    });
    return true;
  }

  sendText(text, options = {}) {
    if (!this.isConnected()) {
      return false;
    }
    const content = String(text || '').trim();
    if (!content) {
      return false;
    }

    this._sendJson({
      clientContent: {
        turns: [
          {
            role: 'user',
            parts: [{ text: content }],
          },
        ],
        turnComplete: options.turnComplete !== false,
      },
    });
    return true;
  }

  _sendSetup() {
    const model = String(this.config.model || '').startsWith('models/')
      ? String(this.config.model)
      : `models/${this.config.model}`;

    const modalities = Array.isArray(this.config.response_modalities) && this.config.response_modalities.length
      ? this.config.response_modalities.map((entry) => String(entry).trim().toUpperCase()).filter(Boolean)
      : ['AUDIO'];

    const setup = {
      model,
      generationConfig: {
        // Live API currently supports one response modality per session.
        responseModalities: [modalities[0]],
      },
      outputAudioTranscription: {},
    };

    if (this.config.system_instruction) {
      setup.systemInstruction = {
        parts: [{ text: String(this.config.system_instruction) }],
      };
    }

    this._sendJson({ setup });
  }

  _handleMessage(rawMessage) {
    let payload;
    try {
      const rawText = Buffer.isBuffer(rawMessage) ? rawMessage.toString('utf8') : String(rawMessage || '');
      payload = JSON.parse(rawText);
    } catch (_error) {
      return;
    }

    if (payload.setupComplete) {
      this.setupComplete = true;
      this._flushPendingMessages();
      this.emit('ready');
    }

    if (payload.error) {
      const err = new Error(payload.error.message || 'Gemini Live API error');
      err.code = payload.error.code || 'GEMINI_LIVE_ERROR';
      this.emit('error', err);
    }

    const server = payload.serverContent || {};
    if (server.interrupted) {
      this.emit('interrupted');
    }

    if (server.inputTranscription && server.inputTranscription.text) {
      this.emit('inputTranscription', {
        text: String(server.inputTranscription.text),
        isFinal: Boolean(server.inputTranscription.isFinal),
      });
    }

    if (server.outputTranscription && server.outputTranscription.text) {
      this.emit('outputTranscription', {
        text: String(server.outputTranscription.text),
        isFinal: Boolean(server.outputTranscription.isFinal),
      });
    }

    const modelTurn = server.modelTurn || {};
    if (Array.isArray(modelTurn.parts)) {
      for (const part of modelTurn.parts) {
        if (part && typeof part.text === 'string' && part.text.trim()) {
          this.emit('text', part.text);
        }
        const inlineData = part && (part.inlineData || part.inline_data);
        if (inlineData && inlineData.data) {
          try {
            const audio = Buffer.from(String(inlineData.data), 'base64');
            if (audio.length > 0) {
              this.emit('audio', {
                chunk: audio,
                mimeType: inlineData.mimeType || inlineData.mime_type || 'audio/pcm',
              });
            }
          } catch (_error) {
            // Ignore malformed inline audio chunks.
          }
        }
      }
    }

    if (server.turnComplete) {
      this.emit('turnComplete');
    }
  }

  _sendJson(payload) {
    if (!this.isConnected()) {
      return;
    }

    const isSetup = payload && Object.prototype.hasOwnProperty.call(payload, 'setup');
    if (!isSetup && !this.setupComplete) {
      this.pendingMessages.push(payload);
      return;
    }

    try {
      this.socket.send(JSON.stringify(payload));
    } catch (error) {
      this.emit('error', error);
    }
  }

  _flushPendingMessages() {
    if (!this.isConnected() || !this.setupComplete || this.pendingMessages.length === 0) {
      return;
    }

    const queue = this.pendingMessages.splice(0, this.pendingMessages.length);
    for (const payload of queue) {
      try {
        this.socket.send(JSON.stringify(payload));
      } catch (error) {
        this.emit('error', error);
      }
    }
  }

  _resolveApiKey() {
    return (
      this.config.api_key
      || this.env.GEMINI_API_KEY
      || this.env.GOOGLE_API_KEY
      || this.env.FALCON_GOOGLE_API_KEY
      || null
    );
  }

  _buildUrl(apiKey) {
    const baseUrl = String(this.config.ws_endpoint || DEFAULT_WS_ENDPOINT);
    const separator = baseUrl.includes('?') ? '&' : '?';
    return `${baseUrl}${separator}key=${encodeURIComponent(apiKey)}`;
  }

  _loadWebSocket() {
    if (this.WebSocket) {
      return this.WebSocket;
    }
    return require('ws');
  }
}

module.exports = {
  GeminiLiveProvider,
};
