'use strict';

const { EventEmitter } = require('events');
const { execFile } = require('child_process');

const { AudioCapture } = require('./audio/capture');
const { AudioPlayback } = require('./audio/playback');
const { createSTTProvider, createTTSProvider } = require('./providers/speech-factory');
const { GeminiLiveProvider } = require('./live/gemini-live-provider');
const { WakeWordDetector } = require('./commands/wake-word');
const { CommandRouter } = require('./commands/router');
const { VOICE_COMMANDS } = require('./commands/registry');
const { CLISwitcher } = require('./providers/switcher');
const { ClaudeBridge } = require('./providers/claude-bridge');
const { CodexBridge } = require('./providers/codex-bridge');
const { FalconAgent } = require('./agent/executor');
const { createFalconTools, __private: toolPrivate } = require('./agent/tools');

const STATES = {
  IDLE: 'idle',
  LISTENING: 'listening',
  PROCESSING: 'processing',
  SPEAKING: 'speaking',
  ERROR: 'error',
};

function serializeError(error) {
  if (!error) {
    return null;
  }
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return {
    message: String(error),
  };
}

function createFallbackLogger() {
  return {
    event(level, record) {
      const payload = {
        ts: new Date().toISOString(),
        level,
        ...(record || {}),
      };
      const line = JSON.stringify(payload);
      if (level === 'error' || level === 'warn') {
        process.stderr.write(`${line}\n`);
        return;
      }
      process.stdout.write(`${line}\n`);
    },
  };
}

class VoiceOrchestrator extends EventEmitter {
  constructor(config = {}, ui = null) {
    super();
    this.config = config;
    this.ui = ui;
    this.logger = config.runtime && config.runtime.logger && typeof config.runtime.logger.event === 'function'
      ? config.runtime.logger
      : createFallbackLogger();

    this.state = STATES.IDLE;
    this.running = false;
    this.currentProvider = (config.cli && config.cli.provider) || 'claude';
    this.lastError = null;
    this.retryCount = 0;
    this.maxRetries = 3;
    this.retryTimer = null;
    this.nextRetryAt = null;
    this.isProcessingTranscript = false;
    this.activeSpeechToken = 0;
    this.lastProcessedTranscript = null;
    this.lastProcessedAt = 0;
    this.commandTimeoutMs = 20000;
    this.commandMaxBuffer = 1024 * 1024;
    this.commandSequence = 0;
    this.telemetry = {
      stt: {
        finalTranscripts: 0,
        errors: 0,
        latencySamples: 0,
        latencyTotalMs: 0,
      },
      tts: {
        requests: 0,
        errors: 0,
        latencySamples: 0,
        latencyTotalMs: 0,
      },
      providerSwitch: {
        attempts: 0,
        successes: 0,
        errors: 0,
        latencySamples: 0,
        latencyTotalMs: 0,
      },
    };

    const voice = config.voice || {};
    this.liveMode = Boolean(voice.live && voice.live.enabled === true);
    const commandGuardConfig = (voice.agent && voice.agent.command_guard) || {};
    this.commandGuard = toolPrivate.createCommandGuard(commandGuardConfig);
    this.behavior = {
      continuous_listening: true,
      interrupt_on_speech: true,
      ...voice.behavior,
    };
    const retry = voice.retry || {};
    if (Number.isFinite(Number(retry.max_retries)) && Number(retry.max_retries) >= 0) {
      this.maxRetries = Number(retry.max_retries);
    }
    this.retryBaseDelayMs = Number.isFinite(Number(retry.base_delay_ms))
      ? Number(retry.base_delay_ms)
      : 500;
    this.retryMaxDelayMs = Number.isFinite(Number(retry.max_delay_ms))
      ? Number(retry.max_delay_ms)
      : 5000;
    this.retryJitter = Number.isFinite(Number(retry.jitter_ratio))
      ? Math.max(0, Math.min(0.5, Number(retry.jitter_ratio)))
      : 0.2;
    const command = voice.command || {};
    if (Number.isFinite(Number(command.timeout_ms)) && Number(command.timeout_ms) > 0) {
      this.commandTimeoutMs = Number(command.timeout_ms);
    }
    if (Number.isFinite(Number(command.max_buffer_bytes)) && Number(command.max_buffer_bytes) > 0) {
      this.commandMaxBuffer = Number(command.max_buffer_bytes);
    }

    this.enableSTT = config.cli ? config.cli.stt !== false : true;
    this.enableTTS = config.cli ? config.cli.tts !== false : true;
    const agentConfig = voice.agent && typeof voice.agent === 'object' ? voice.agent : {};
    this.transcriptSanitization = {
      enabled: !(
        agentConfig.transcript_sanitization
        && agentConfig.transcript_sanitization.enabled === false
      ),
    };

    this.capture = null;
    this.playback = null;
    this.stt = null;
    this.tts = null;
    this.sttStream = null;
    this.wakeWord = null;
    this.router = null;
    this.switcher = null;
    this.agent = null;
    this.claudeBridge = null;
    this.codexBridge = null;
    this.live = null;
    this.liveAudioChunks = [];
    this.liveCaptureDataHandler = null;
    this.livePlaybackChain = Promise.resolve();
  }

  async start() {
    if (this.running) {
      return;
    }

    this.running = true;
    this.lastError = null;
    this.retryCount = 0;
    this.isProcessingTranscript = false;
    this.lastProcessedTranscript = null;
    this.lastProcessedAt = 0;
    this.activeSpeechToken = 0;

    if (this.ui && typeof this.ui.init === 'function') {
      this.ui.init();
    }

    await this._initializeComponents();
    await this._startAudioPipeline();

    this._setState(STATES.IDLE);
    this._updateStatus();
    this._addMessage('assistant', 'Falcon online. Diga "Olá Falcon" para começar.');
    this._log('info', 'orchestrator.started', {
      sttEnabled: this.enableSTT,
      ttsEnabled: this.enableTTS,
      provider: this.currentProvider,
    });
    this.emit('started');
  }

  async stop() {
    if (!this.running) {
      return;
    }

    this.running = false;
    this._clearRetryTimer();
    this.isProcessingTranscript = false;
    this.lastProcessedTranscript = null;
    this.lastProcessedAt = 0;
    this._cancelActiveSpeech();

    try {
      if (this.capture) await this.capture.stop();
      if (this.playback && typeof this.playback.stop === 'function') this.playback.stop();
      this._destroySttStream();
      if (this.stt) await this.stt.close();
      if (this.tts) await this.tts.close();
      if (this.live) await this.live.close();
      if (this.wakeWord) this.wakeWord.deactivate('shutdown');
    } finally {
      this.sttStream = null;
      this._setState(STATES.IDLE);
      this._updateStatus();
      this._log('info', 'orchestrator.stopped', {
        telemetry: this.getTelemetry(),
      });
      this.emit('stopped');
    }
  }

  async processTranscript(text) {
    if (!this.running) {
      return null;
    }

    const transcript = String(text || '').trim();
    if (!transcript) {
      return null;
    }

    this.emit('transcript', transcript);

    if (this.behavior.interrupt_on_speech && this.state === STATES.SPEAKING && this.playback) {
      this._interruptPlayback();
      this._setState(STATES.LISTENING);
      this._addMessage('system', 'Interrompido por nova fala.');
    }

    if (this.isProcessingTranscript) {
      return null;
    }
    const now = Date.now();
    if (
      this.lastProcessedTranscript
      && this.lastProcessedTranscript === transcript
      && now - this.lastProcessedAt < 1500
    ) {
      return null;
    }

    this.isProcessingTranscript = true;
    this.lastProcessedTranscript = transcript;
    this.lastProcessedAt = now;

    const correlationId = this._nextCorrelationId();
    const commandStartedAt = Date.now();
    this._log('info', 'command.lifecycle.received', {
      correlationId,
      transcriptLength: transcript.length,
      wakeWordActive: this.wakeWord ? this.wakeWord.isActivated : false,
    });

    try {
      let commandText = transcript;
      if (!this.wakeWord.isActivated) {
        const activated = this.wakeWord.check(transcript);
        if (!activated) {
          return null;
        }
        commandText = this.wakeWord.extractCommand(transcript);
        this._setState(STATES.LISTENING);
        this._updateStatus({ wakeDetected: true });
        if (!commandText) {
          await this.speak('Sim?');
          return null;
        }
      }

      const sanitized = this._sanitizeTranscript(commandText);
      if (!sanitized.text) {
        return null;
      }
      if (sanitized.wasRedacted) {
        this._addMessage('system', 'Dados sensíveis foram redigidos antes do processamento.');
      }
      this._addMessage('user', sanitized.text);
      this._setState(STATES.PROCESSING);

      try {
        const route = this.router.route(sanitized.text);
        route.commandText = sanitized.text;
        route.originalText = commandText;
        route.sanitization = sanitized;
        this._log('info', 'command.lifecycle.routed', {
          correlationId,
          action: route.action,
          type: route.type,
        });
        this.emit('command', route);
        const response = await this.executeCommand(route, { correlationId });
        if (response) {
          await this.speak(response);
        }

        if (!this.behavior.continuous_listening) {
          this.wakeWord.deactivate('single_turn');
          this._setState(STATES.IDLE);
        } else {
          this._setState(STATES.LISTENING);
        }

        this._updateStatus();
        this._log('info', 'command.lifecycle.completed', {
          correlationId,
          action: route.action,
          hasResponse: Boolean(response),
          durationMs: Date.now() - commandStartedAt,
        });
        return response;
      } catch (error) {
        this.lastError = error;
        this._setState(STATES.ERROR);
        this._showError(error.message || 'Erro ao processar transcript');
        this._log('error', 'command.lifecycle.failed', {
          correlationId,
          durationMs: Date.now() - commandStartedAt,
          error: serializeError(error),
        });
        await this.speak('Tive um erro ao processar o comando.');
        this._setState(STATES.LISTENING);
        return null;
      }
    } finally {
      this.isProcessingTranscript = false;
    }
  }

  async speak(text) {
    const message = String(text || '').trim();
    if (!message) {
      return;
    }

    if (this.liveMode && this.live && this.live.isConnected()) {
      this._addMessage('assistant', message);
      this.live.sendText(message, { turnComplete: true });
      return;
    }

    const speechToken = this._nextSpeechToken();
    this._setState(STATES.SPEAKING);
    this._addMessage('assistant', message);
    this.emit('speak', message);

    if (!this.enableTTS || !this.tts || !this.playback) {
      this._setState(STATES.LISTENING);
      return;
    }

    const ttsStartedAt = Date.now();
    this.telemetry.tts.requests += 1;
    this._log('debug', 'tts.request.start', {
      chars: message.length,
      requestCount: this.telemetry.tts.requests,
    });

    try {
      const audio = await this.tts.synthesize(message);
      if (audio && audio.length > 0) {
        await this.playback.play(audio);
      }
      this._recordLatency('tts', Date.now() - ttsStartedAt);
      this._log('debug', 'tts.request.success', {
        latencyMs: Date.now() - ttsStartedAt,
      });
    } catch (error) {
      this.telemetry.tts.errors += 1;
      if (!this._isSpeechTokenActive(speechToken)) {
        return;
      }
      this._showError(`TTS failed: ${error.message}`);
      this._log('error', 'tts.request.error', {
        latencyMs: Date.now() - ttsStartedAt,
        error: serializeError(error),
      });
    } finally {
      if (this.running && this._isSpeechTokenActive(speechToken)) {
        this._setState(STATES.LISTENING);
      }
    }
  }

  async executeCommand(route, context = {}) {
    if (!route || !route.action) {
      return 'Não consegui entender o comando.';
    }
    const correlationId = context.correlationId || null;

    if (route.type === 'switch_provider') {
      const previousProvider = this.currentProvider;
      const target = route.params && route.params.provider
        ? route.params.provider
        : route.action.includes('codex')
          ? 'codex'
          : 'claude';
      const switchStartedAt = Date.now();
      this.telemetry.providerSwitch.attempts += 1;
      this._log('info', 'provider.switch.attempt', {
        correlationId,
        from: previousProvider,
        to: target,
        attempts: this.telemetry.providerSwitch.attempts,
      });
      const result = await this.switcher.switch(target);
      this._recordLatency('providerSwitch', Date.now() - switchStartedAt);
      if (!result.success) {
        this.telemetry.providerSwitch.errors += 1;
        this._log('error', 'provider.switch.failed', {
          correlationId,
          from: previousProvider,
          to: target,
          latencyMs: Date.now() - switchStartedAt,
          error: serializeError(result.error),
        });
        return `Falha ao mudar provider para ${target}: ${result.error.message}`;
      }
      this.telemetry.providerSwitch.successes += 1;
      this.currentProvider = target;
      this._updateStatus();
      this._log('info', 'provider.switch.success', {
        correlationId,
        from: previousProvider,
        to: target,
        latencyMs: Date.now() - switchStartedAt,
        successes: this.telemetry.providerSwitch.successes,
      });
      return `Mudando para ${target}.`;
    }

    if (route.action === 'help') {
      return 'Comandos: switch to claude, switch to codex, show workers, status, run qa.';
    }

    if (route.action === 'status') {
      return `Provider atual: ${this.currentProvider}. Estado: ${this.state}.`;
    }

    if (route.action === 'stop') {
      this.wakeWord.deactivate('manual');
      this._setState(STATES.IDLE);
      return 'Ok. Voltando ao modo de espera.';
    }

    if (route.action === 'exit') {
      await this.stop();
      return 'Falcon encerrado.';
    }

    if (route.type === 'command' && route.params && route.params.command) {
      const cmdOutput = await this._runAiosCommand(route.params.command, route.params);
      return cmdOutput || `Comando executado: aiox ${route.params.command}`;
    }

    const query = route.commandText || route.originalText || '';
    if (!query) {
      return 'Não recebi uma pergunta válida.';
    }

    const providerAnswer = await this._executeWithCurrentProvider(query);
    if (providerAnswer) {
      return providerAnswer;
    }

    const fallback = await this.agent.invoke(query);
    return fallback && fallback.content
      ? fallback.content
      : 'Não consegui obter resposta agora.';
  }

  getState() {
    return {
      running: this.running,
      state: this.state,
      provider: this.currentProvider,
      wakeWordActive: this.wakeWord ? this.wakeWord.isActivated : false,
      lastError: this.lastError ? this.lastError.message : null,
      retries: this.retryCount,
    };
  }

  getTelemetry() {
    const summary = {};
    ['stt', 'tts', 'providerSwitch'].forEach((bucket) => {
      const entry = this.telemetry[bucket];
      const avgLatencyMs = entry.latencySamples > 0
        ? Number((entry.latencyTotalMs / entry.latencySamples).toFixed(2))
        : 0;
      summary[bucket] = {
        ...entry,
        avgLatencyMs,
      };
    });
    return summary;
  }

  async _initializeComponents() {
    const voice = this.config.voice || {};

    const playbackConfig = {
      ...(voice.audio || {}),
      sample_rate: Number((voice.tts && voice.tts.sample_rate_hertz) || (voice.audio && voice.audio.sample_rate) || 16000),
    };

    this.capture = new AudioCapture(voice.audio || {});
    this.playback = new AudioPlayback(playbackConfig);
    this.stt = this.liveMode ? null : createSTTProvider(voice.stt || {}, { env: process.env });
    this.tts = this.liveMode ? null : createTTSProvider(voice.tts || {}, { env: process.env });
    this.live = this.liveMode ? new GeminiLiveProvider(voice.live || {}, { env: process.env }) : null;
    this.wakeWord = new WakeWordDetector({
      ...(voice || {}),
      ...(voice.behavior || {}),
    });
    this.router = new CommandRouter(this.config, VOICE_COMMANDS);
    this.switcher = new CLISwitcher({
      initialProvider: this.currentProvider,
    });

    this.claudeBridge = new ClaudeBridge((this.config.providers && this.config.providers.claude) || {});
    this.codexBridge = new CodexBridge((this.config.providers && this.config.providers.codex) || {});

    const tools = createFalconTools(
      { switcher: this.switcher },
      {
        cwd: process.cwd(),
        commandGuard: (voice.agent && voice.agent.command_guard) || {},
      }
    );
    this.agent = new FalconAgent(voice.agent || {}, tools);

    this.capture.on('error', (err) => this._handlePipelineError('audio_capture', err));
    this.playback.on('error', (err) => this._handlePipelineError('audio_playback', err));
    if (this.live) {
      this.live.on('error', (err) => this._handlePipelineError('gemini_live', err, true));
      this.live.on('inputTranscription', (entry) => {
        if (!entry || !entry.text) return;
        this.emit('stt', { transcript: entry.text, isFinal: Boolean(entry.isFinal), confidence: 0 });
        if (entry.isFinal) {
          this._addMessage('user', entry.text);
        }
      });
      this.live.on('outputTranscription', (entry) => {
        if (!entry || !entry.text) return;
        if (entry.isFinal) {
          this._addMessage('assistant', entry.text);
        }
      });
      this.live.on('audio', (payload) => {
        if (payload && payload.chunk && Buffer.isBuffer(payload.chunk)) {
          this.liveAudioChunks.push(payload.chunk);
        }
      });
      this.live.on('turnComplete', () => {
        this._flushLiveAudio();
      });
      this.live.on('interrupted', () => {
        this.liveAudioChunks = [];
        this._interruptPlayback();
        this._setState(STATES.LISTENING);
      });
    }
    this.wakeWord.on('activated', () => {
      this._setState(STATES.LISTENING);
      this._updateStatus({ wakeDetected: true });
      if (this.ui && typeof this.ui.flashWakeWord === 'function') {
        this.ui.flashWakeWord();
      }
    });
    this.wakeWord.on('deactivated', () => {
      if (this.running) {
        this._setState(STATES.IDLE);
        this._updateStatus();
      }
    });
    this.switcher.on('switched', (_from, to) => {
      this.currentProvider = to;
      this._updateStatus();
    });

    await this.agent.initialize();
    await this.claudeBridge.initialize();
    await this.codexBridge.initialize();

    if (this.liveMode) {
      await this.live.initialize();
    } else if (this.enableTTS) {
      await this.tts.initialize();
    }
    if (!this.liveMode && this.enableSTT) {
      await this.stt.initialize();
    }
  }

  async _startAudioPipeline() {
    if (this.liveMode) {
      try {
        await this.live.connect();
        if (!this.liveCaptureDataHandler) {
          this.liveCaptureDataHandler = (chunk) => {
            this.live.sendAudioChunk(chunk);
          };
          this.capture.on('data', this.liveCaptureDataHandler);
        }
        await this.capture.start();
        this.retryCount = 0;
        this._clearRetryTimer();
        this._setState(STATES.LISTENING);
        this._updateStatus({ retries: this.retryCount, retrying: false, nextRetryMs: null });
        return true;
      } catch (error) {
        this._handlePipelineError('live_pipeline', error, true);
        return false;
      }
    }

    if (!this.enableSTT) {
      this._setState(STATES.LISTENING);
      return true;
    }

    try {
      this._destroySttStream();
      this.sttStream = await this.stt.createStreamingRecognition();
      this.sttStream.on('data', (data) => this._handleSTTData(data));
      this.sttStream.on('error', (err) => this._handlePipelineError('stt_stream', err, true));
      await this.capture.start();
      this.capture.pipe(this.sttStream);
      this.retryCount = 0;
      this._clearRetryTimer();
      this._updateStatus({ retries: this.retryCount, retrying: false, nextRetryMs: null });
      return true;
    } catch (error) {
      this._handlePipelineError('audio_pipeline', error, true);
      return false;
    }
  }

  _handleSTTData(data) {
    const result = data && data.results && data.results[0];
    if (!result || !result.alternatives || !result.alternatives[0]) {
      return;
    }

    const transcript = String(result.alternatives[0].transcript || '').trim();
    if (!transcript) {
      return;
    }

    const isFinal = Boolean(result.isFinal);
    const confidence = Number(result.alternatives[0].confidence || 0);
    this.emit('stt', { transcript, isFinal, confidence });

    if (!isFinal) {
      if (this.behavior.interrupt_on_speech && this.state === STATES.SPEAKING && transcript.length >= 2) {
        this._interruptPlayback();
        this._setState(STATES.LISTENING);
      }
      this.wakeWord.checkPartial(transcript);
      return;
    }

    const startedAt = Date.now();
    this.telemetry.stt.finalTranscripts += 1;
    this.processTranscript(transcript)
      .then(() => {
        this._recordLatency('stt', Date.now() - startedAt);
      })
      .catch((err) => {
        this._handlePipelineError('process_transcript', err);
      });
  }

  async _executeWithCurrentProvider(prompt) {
    const bridge = this.currentProvider === 'codex' ? this.codexBridge : this.claudeBridge;
    if (!bridge) {
      return null;
    }

    try {
      const res = await bridge.execute(prompt);
      if (res && res.success && res.content) {
        return res.content;
      }
    } catch (_error) {
      // Fall through to agent fallback.
    }
    return null;
  }

  async _runAiosCommand(command, params = {}) {
    const args = this._splitCommandArgs(command);
    if (args.length === 0) {
      return '';
    }
    const startedAt = Date.now();

    const guard = toolPrivate.guardAioxCommand(command, params, this.commandGuard);
    if (!guard.success) {
      this._log('warn', 'command.lifecycle.denied', {
        command,
        code: guard.error.code,
      });
      this._log('warn', 'command.aiox.failed', {
        failureClass: 'guard_denied',
        command,
        args,
        code: guard.error.code,
        message: guard.error.message,
        durationMs: Date.now() - startedAt,
      });
      return `Comando negado (${guard.error.code}): ${guard.error.message}`;
    }

    return new Promise((resolve) => {
      execFile('aiox', args, {
        timeout: this.commandTimeoutMs,
        maxBuffer: this.commandMaxBuffer,
      }, (error, stdout, stderr) => {
        if (error) {
          const failureClass = this._classifyAiosCommandFailure(error);
          this._log('error', 'command.aiox.failed', {
            failureClass,
            command,
            args,
            durationMs: Date.now() - startedAt,
            error: {
              code: error.code,
              killed: Boolean(error.killed),
              signal: error.signal || null,
              message: error.message,
            },
            stderrLength: String(stderr || '').length,
            stdoutLength: String(stdout || '').length,
          });
          if (error.code === 'ENOENT') {
            resolve('Falha no comando: executável "aiox" não encontrado no PATH.');
            return;
          }

          const timedOut = error.killed || error.signal === 'SIGTERM';
          if (timedOut) {
            resolve(`Falha no comando: tempo limite excedido (${this.commandTimeoutMs}ms).`);
            return;
          }

          const msg = (stderr || stdout || error.message || '').toString().trim();
          resolve(msg ? `Falha no comando: ${msg}` : `Falha ao executar: aiox ${command}`);
          return;
        }
        const out = String(stdout || '').trim();
        if (out) {
          resolve(out);
          return;
        }
        resolve(String(stderr || '').trim());
      });
    });
  }

  _classifyAiosCommandFailure(error) {
    if (!error || typeof error !== 'object') {
      return 'execution_error';
    }
    if (error.code === 'ENOENT') {
      return 'binary_not_found';
    }
    if (error.killed || error.signal === 'SIGTERM') {
      return 'timeout';
    }
    if (typeof error.code === 'number') {
      return 'exit_nonzero';
    }
    return 'execution_error';
  }

  _handlePipelineError(source, error, shouldRetry = false) {
    this.lastError = error instanceof Error ? error : new Error(String(error));
    this._incrementErrorTelemetry(source);
    this._log('error', 'pipeline.error', {
      source,
      shouldRetry,
      retries: this.retryCount,
      error: serializeError(this.lastError),
    });
    this._showError(`${source}: ${this.lastError.message}`);
    this._setState(STATES.ERROR);
    this._updateStatus({ retrying: false, nextRetryMs: null });

    if (!shouldRetry || !this.running) {
      return;
    }

    if (this.retryTimer) {
      return;
    }

    if (this.retryCount >= this.maxRetries) {
      return;
    }

    this.retryCount += 1;
    const attemptDelay = this.retryBaseDelayMs * Math.pow(2, Math.max(0, this.retryCount - 1));
    const cappedDelay = Math.min(this.retryMaxDelayMs, attemptDelay);
    const jitter = Math.round(cappedDelay * this.retryJitter * Math.random());
    const backoffMs = cappedDelay + jitter;
    this.nextRetryAt = Date.now() + backoffMs;
    this._updateStatus({ retries: this.retryCount, retrying: true, nextRetryMs: backoffMs });
    this.retryTimer = setTimeout(async () => {
      this.retryTimer = null;
      if (!this.running) return;
      try {
        this._log('warn', 'pipeline.retry.start', {
          source,
          retryCount: this.retryCount,
          backoffMs,
        });
        const restarted = await this._startAudioPipeline();
        if (!restarted) {
          return;
        }
        this._setState(STATES.LISTENING);
        this._updateStatus({ retrying: false, nextRetryMs: null });
        this._log('info', 'pipeline.retry.success', {
          source,
          retryCount: this.retryCount,
        });
      } catch (retryError) {
        this._showError(`retry_failed: ${retryError.message}`);
        this._log('error', 'pipeline.retry.failed', {
          source,
          retryCount: this.retryCount,
          error: serializeError(retryError),
        });
      }
    }, backoffMs);
  }

  _splitCommandArgs(command) {
    const raw = String(command || '').trim();
    if (!raw) {
      return [];
    }

    const matches = raw.match(/"([^"\\]|\\.)*"|'([^'\\]|\\.)*'|[^\s]+/g) || [];
    return matches
      .map((token) => token.trim())
      .filter(Boolean)
      .map((token) => {
        if ((token.startsWith('"') && token.endsWith('"')) || (token.startsWith('\'') && token.endsWith('\''))) {
          return token.slice(1, -1);
        }
        return token;
      });
  }

  _nextSpeechToken() {
    this.activeSpeechToken += 1;
    return this.activeSpeechToken;
  }

  _isSpeechTokenActive(token) {
    return token === this.activeSpeechToken;
  }

  _cancelActiveSpeech() {
    this.activeSpeechToken += 1;
  }

  _interruptPlayback() {
    this._cancelActiveSpeech();
    if (!this.playback) {
      return;
    }
    try {
      if (typeof this.playback.interrupt === 'function') {
        this.playback.interrupt();
      } else if (typeof this.playback.stop === 'function') {
        this.playback.stop();
      }
    } catch (_error) {
      // Ignore playback interruption errors during barge-in.
    }
  }

  _flushLiveAudio() {
    if (!this.playback || this.liveAudioChunks.length === 0) {
      return;
    }
    const audio = Buffer.concat(this.liveAudioChunks.splice(0, this.liveAudioChunks.length));
    this.livePlaybackChain = this.livePlaybackChain
      .then(async () => {
        if (!this.running || !audio.length) return;
        this._setState(STATES.SPEAKING);
        await this.playback.play(audio);
        if (this.running) {
          this._setState(STATES.LISTENING);
        }
      })
      .catch((error) => {
        this._handlePipelineError('live_audio_playback', error);
      });
  }

  _clearRetryTimer() {
    if (!this.retryTimer) {
      this.nextRetryAt = null;
      return;
    }
    clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.nextRetryAt = null;
  }

  _destroySttStream() {
    if (!this.sttStream) {
      return;
    }

    if (this.capture && typeof this.capture.unpipe === 'function') {
      try {
        this.capture.unpipe(this.sttStream);
      } catch (_error) {
        // Best-effort cleanup.
      }
    }

    if (typeof this.sttStream.removeAllListeners === 'function') {
      this.sttStream.removeAllListeners();
    }
    if (typeof this.sttStream.destroy === 'function') {
      this.sttStream.destroy();
    }
    this.sttStream = null;
  }

  _setState(nextState) {
    if (this.state === nextState) {
      return;
    }
    const previousState = this.state;
    this.state = nextState;
    this.emit('stateChange', previousState, nextState);
    if (this.ui && typeof this.ui.setState === 'function') {
      this.ui.setState(nextState);
    }
  }

  _updateStatus(extra = {}) {
    if (this.ui && typeof this.ui.updateStatus === 'function') {
      this.ui.updateStatus({
        provider: this.currentProvider,
        state: this.state,
        retries: this.retryCount,
        ...extra,
      });
    }
  }

  _addMessage(role, text) {
    if (this.ui && typeof this.ui.addMessage === 'function') {
      this.ui.addMessage(role, text);
    }
  }

  _sanitizeTranscript(text) {
    const value = String(text || '');
    if (!this.transcriptSanitization.enabled) {
      return { text: value.trim(), wasRedacted: false, redactions: [] };
    }

    const rules = [
      { name: 'email', regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, replacement: '[REDACTED_EMAIL]' },
      { name: 'bearer', regex: /\bBearer\s+[A-Za-z0-9\-._~+/]+=*\b/gi, replacement: '[REDACTED_TOKEN]' },
      { name: 'secret_like', regex: /\b(?:sk|rk|pk|ghp|xoxb|AIza)[A-Za-z0-9_-]{8,}\b/g, replacement: '[REDACTED_KEY]' },
      { name: 'card_like', regex: /\b(?:\d[ -]*?){13,16}\b/g, replacement: '[REDACTED_NUMBER]' },
    ];

    let sanitized = value;
    const redactions = [];
    for (const rule of rules) {
      const matches = sanitized.match(rule.regex);
      if (!matches || matches.length === 0) {
        continue;
      }
      sanitized = sanitized.replace(rule.regex, rule.replacement);
      redactions.push({ rule: rule.name, count: matches.length });
    }

    return {
      text: sanitized.trim(),
      wasRedacted: redactions.length > 0,
      redactions,
    };
  }

  _showError(message) {
    if (this.ui && typeof this.ui.showError === 'function') {
      this.ui.showError(message);
      return;
    }
    process.stderr.write(`[falcon-voice] ${message}\n`);
  }

  _nextCorrelationId() {
    this.commandSequence += 1;
    return `cmd-${Date.now().toString(36)}-${this.commandSequence.toString(36)}`;
  }

  _recordLatency(bucket, latencyMs) {
    const key = this.telemetry[bucket];
    if (!key || !Number.isFinite(latencyMs) || latencyMs < 0) {
      return;
    }
    key.latencySamples += 1;
    key.latencyTotalMs += latencyMs;
  }

  _incrementErrorTelemetry(source) {
    const value = String(source || '').toLowerCase();
    if (value.includes('stt') || value.includes('transcript')) {
      this.telemetry.stt.errors += 1;
      return;
    }
    if (value.includes('tts') || value.includes('playback')) {
      this.telemetry.tts.errors += 1;
    }
  }

  _log(level, event, fields = {}) {
    this.logger.event(level, {
      event,
      component: 'falcon-voice-orchestrator',
      state: this.state,
      provider: this.currentProvider,
      ...fields,
    });
  }
}

module.exports = {
  VoiceOrchestrator,
  STATES,
};
