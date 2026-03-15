'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { Duplex } = require('stream');

function writeWavPcm16Mono(filePath, pcmBuffer, sampleRate) {
  const channels = 1;
  const bitsPerSample = 16;
  const byteRate = sampleRate * channels * (bitsPerSample / 8);
  const blockAlign = channels * (bitsPerSample / 8);
  const dataSize = pcmBuffer.length;
  const header = Buffer.alloc(44);

  header.write('RIFF', 0);
  header.writeUInt32LE(36 + dataSize, 4);
  header.write('WAVE', 8);
  header.write('fmt ', 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(channels, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(byteRate, 28);
  header.writeUInt16LE(blockAlign, 32);
  header.writeUInt16LE(bitsPerSample, 34);
  header.write('data', 36);
  header.writeUInt32LE(dataSize, 40);

  fs.writeFileSync(filePath, Buffer.concat([header, pcmBuffer]));
}

class NagaRecognitionStream extends Duplex {
  constructor(provider) {
    super({ readableObjectMode: true });
    this.provider = provider;
    this.buffers = [];
    this.bufferedBytes = 0;
    this.flushing = false;
    this.lastTranscript = '';

    const chunkMs = Number(provider.config.chunk_ms) || 6000;
    this.flushEveryMs = Math.max(2000, chunkMs);
    this.timer = setInterval(() => {
      this._flushBufferedAudio().catch((error) => this.emit('error', error));
    }, this.flushEveryMs);
  }

  _read() {}

  _write(chunk, _encoding, callback) {
    if (Buffer.isBuffer(chunk) && chunk.length > 0) {
      this.buffers.push(chunk);
      this.bufferedBytes += chunk.length;
    }
    callback();
  }

  async _final(callback) {
    try {
      await this._flushBufferedAudio(true);
      callback();
    } catch (error) {
      callback(error);
    }
  }

  _destroy(error, callback) {
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    callback(error);
  }

  async _flushBufferedAudio(force = false) {
    if (this.flushing || this.bufferedBytes === 0) {
      return;
    }

    const minMs = Number(this.provider.config.min_chunk_ms) || 2500;
    const minBytes = Math.floor((this.provider.config.sample_rate * 2) * (minMs / 1000));
    if (!force && this.bufferedBytes < minBytes) {
      return;
    }

    this.flushing = true;
    const payload = Buffer.concat(this.buffers, this.bufferedBytes);
    this.buffers = [];
    this.bufferedBytes = 0;

    try {
      const transcript = await this.provider.transcribePCM(payload);
      const normalized = String(transcript || '').trim();
      if (!normalized || normalized === this.lastTranscript) {
        return;
      }
      this.lastTranscript = normalized;

      this.push({
        results: [{
          alternatives: [{ transcript: normalized, confidence: 0.85 }],
          isFinal: true,
        }],
      });
    } finally {
      this.flushing = false;
    }
  }
}

class NagaSTTProvider {
  constructor(config = {}, options = {}) {
    this.config = {
      provider: 'naga_cloud',
      api_base_url: 'https://api.naga.ac/v1',
      model: 'whisper-large-v3:free',
      language: 'pt',
      sample_rate: 16000,
      chunk_ms: 6000,
      min_chunk_ms: 2500,
      timeout_ms: 45000,
      prompt: '',
      ...config,
    };

    this.env = options.env || process.env;
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    if (typeof this.fetchImpl !== 'function') {
      const error = new Error('Fetch API unavailable for Naga STT provider');
      error.code = 'NAGA_FETCH_UNAVAILABLE';
      throw error;
    }
    const apiKey = this._resolveApiKey();
    if (!apiKey) {
      const error = new Error('Naga API key missing. Set NAGA_API_KEY or FALCON_NAGA_API_KEY.');
      error.code = 'NAGA_API_KEY_MISSING';
      throw error;
    }
    this.initialized = true;
  }

  async createStreamingRecognition() {
    if (!this.initialized) {
      await this.initialize();
    }
    return new NagaRecognitionStream(this);
  }

  async transcribePCM(pcmBuffer) {
    if (!Buffer.isBuffer(pcmBuffer) || pcmBuffer.length === 0) {
      return '';
    }
    const tempPath = path.join(os.tmpdir(), `falcon-naga-stt-${Date.now()}-${Math.random().toString(16).slice(2)}.wav`);
    try {
      writeWavPcm16Mono(tempPath, pcmBuffer, Number(this.config.sample_rate) || 16000);
      const result = await this.transcribeFile(tempPath);
      return result.transcript || '';
    } finally {
      try { fs.unlinkSync(tempPath); } catch (_error) {}
    }
  }

  async transcribeFile(filePath) {
    if (!this.initialized) {
      await this.initialize();
    }

    const fileBuffer = fs.readFileSync(filePath);
    const apiKey = this._resolveApiKey();
    const baseUrl = this._resolveBaseUrl();

    const form = new FormData();
    form.append('model', String(this.config.model || 'whisper-large-v3:free'));
    if (this.config.prompt) {
      form.append('prompt', String(this.config.prompt));
    }
    if (this.config.language) {
      form.append('language', String(this.config.language));
    }
    form.append('file', new Blob([fileBuffer], { type: 'audio/wav' }), path.basename(filePath) || 'audio.wav');

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Math.max(5000, Number(this.config.timeout_ms) || 45000));

    let response;
    try {
      response = await this.fetchImpl(`${baseUrl}/audio/transcriptions`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
        },
        body: form,
        signal: controller.signal,
      });
    } catch (error) {
      const wrapped = new Error(error && error.name === 'AbortError'
        ? 'Naga STT request timed out'
        : `Naga STT network error: ${error.message || String(error)}`);
      wrapped.code = error && error.name === 'AbortError' ? 'NAGA_STT_TIMEOUT' : 'NAGA_STT_NETWORK_ERROR';
      throw wrapped;
    } finally {
      clearTimeout(timeout);
    }

    const raw = await response.text();
    let payload = {};
    try {
      payload = raw ? JSON.parse(raw) : {};
    } catch (_error) {
      payload = {};
    }

    if (!response.ok) {
      const detail = payload && payload.error && payload.error.message
        ? payload.error.message
        : raw || `HTTP ${response.status}`;
      const error = new Error(`Naga STT failed: ${detail}`);
      error.code = 'NAGA_STT_HTTP_ERROR';
      error.status = response.status;
      throw error;
    }

    return {
      transcript: String(payload.text || '').trim(),
      isFinal: true,
      confidence: payload.text ? 0.85 : 0,
      languageCode: this.config.language,
    };
  }

  async close() {
    this.initialized = false;
  }

  _resolveApiKey() {
    return this.config.api_key
      || this.env.NAGA_API_KEY
      || this.env.FALCON_NAGA_API_KEY
      || this.env.OPENAI_API_KEY
      || null;
  }

  _resolveBaseUrl() {
    return String(this.config.api_base_url || this.env.NAGA_API_BASE_URL || 'https://api.naga.ac/v1').replace(/\/$/, '');
  }
}

module.exports = {
  NagaSTTProvider,
};
