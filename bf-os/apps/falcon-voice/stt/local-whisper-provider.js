'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { Duplex } = require('stream');
const { execFile, spawnSync } = require('child_process');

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

function commandExists(command) {
  if (!command) return false;
  if (path.isAbsolute(command) && fs.existsSync(command)) {
    return true;
  }
  const which = spawnSync('which', [command], { stdio: 'ignore' });
  return which.status === 0;
}

function resolveUserCommand(command) {
  if (!command) return '';
  if (commandExists(command)) return command;
  const home = process.env.HOME || '';
  const candidates = [
    path.join(home, 'Library', 'Python', '3.9', 'bin', command),
    path.join(home, '.local', 'bin', command),
  ];
  for (const candidate of candidates) {
    if (commandExists(candidate)) {
      return candidate;
    }
  }
  return '';
}

class LocalRecognitionStream extends Duplex {
  constructor(provider) {
    super({ readableObjectMode: true });
    this.provider = provider;
    this.buffers = [];
    this.bufferedBytes = 0;
    this.flushing = false;
    this.destroyedByCaller = false;

    const chunkMs = Number(provider.config.chunk_ms) || 2200;
    this.flushEveryMs = Math.max(800, chunkMs);
    this.timer = setInterval(() => {
      this._flushBufferedAudio().catch((error) => this.emit('error', error));
    }, this.flushEveryMs);
  }

  _read() {}

  _write(chunk, _encoding, callback) {
    if (!Buffer.isBuffer(chunk) || chunk.length === 0) {
      callback();
      return;
    }
    this.buffers.push(chunk);
    this.bufferedBytes += chunk.length;
    callback();
  }

  async _final(callback) {
    try {
      await this._flushBufferedAudio();
      callback();
    } catch (error) {
      callback(error);
    }
  }

  _destroy(error, callback) {
    this.destroyedByCaller = true;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    callback(error);
  }

  async _flushBufferedAudio() {
    if (this.flushing || this.bufferedBytes === 0 || this.destroyedByCaller) {
      return;
    }

    const minMs = Number(this.provider.config.min_chunk_ms) || 900;
    const minBytes = Math.floor((this.provider.config.sample_rate * 2) * (minMs / 1000));
    if (this.bufferedBytes < minBytes) {
      return;
    }

    this.flushing = true;
    const payload = Buffer.concat(this.buffers, this.bufferedBytes);
    this.buffers = [];
    this.bufferedBytes = 0;

    try {
      const transcript = await this.provider.transcribePCM(payload);
      if (transcript) {
        this.push({
          results: [{
            alternatives: [{ transcript, confidence: 0.85 }],
            isFinal: true,
          }],
        });
      }
    } finally {
      this.flushing = false;
    }
  }
}

class LocalWhisperProvider {
  constructor(config = {}) {
    this.config = {
      provider: 'local_whisper',
      model: 'large-v3-turbo',
      language: 'pt',
      sample_rate: 16000,
      chunk_ms: 2200,
      min_chunk_ms: 900,
      command: 'insanely-fast-whisper',
      command_args: [
        '--file-name',
        '{input}',
        '--device-id',
        '{device}',
        '--model-name',
        '{model}',
        '--batch-size',
        '{batch_size}',
        '--transcript-path',
        '{transcript_path}',
      ],
      device_id: 'mps',
      batch_size: 4,
      timeout_ms: 180000,
      ...config,
    };

    this.initialized = false;
    this.mockMode = false;
    this.command = '';
  }

  async initialize() {
    if (this.initialized) {
      return;
    }

    this.command = this._resolveCommand();
    this.mockMode = !this.command;
    this.initialized = true;
  }

  async createStreamingRecognition() {
    if (!this.initialized) {
      await this.initialize();
    }
    return new LocalRecognitionStream(this);
  }

  async transcribePCM(pcmBuffer) {
    if (!Buffer.isBuffer(pcmBuffer) || pcmBuffer.length === 0) {
      return '';
    }

    const tempPath = path.join(os.tmpdir(), `falcon-local-stt-${Date.now()}-${Math.random().toString(16).slice(2)}.wav`);
    try {
      writeWavPcm16Mono(tempPath, pcmBuffer, Number(this.config.sample_rate) || 16000);
      const result = await this.transcribeFile(tempPath);
      return result.transcript || '';
    } finally {
      try {
        fs.unlinkSync(tempPath);
      } catch (_error) {
        // Ignore cleanup failure.
      }
    }
  }

  async transcribeFile(filePath) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (this.mockMode) {
      return {
        transcript: '',
        isFinal: true,
        confidence: 0,
        languageCode: this.config.language,
      };
    }

    const invocation = this._buildCommandArgs(filePath);
    const transcriptPath = path.join(
      os.tmpdir(),
      `falcon-local-stt-result-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
    );
    const output = await this._execCommand(
      this.command,
      invocation.args,
      invocation.transcriptPath || transcriptPath,
      Number(this.config.timeout_ms) || 30000
    );

    return {
      transcript: output,
      isFinal: true,
      confidence: output ? 0.85 : 0,
      languageCode: this.config.language,
    };
  }

  async close() {
    this.initialized = false;
    this.mockMode = false;
    this.command = '';
  }

  _resolveCommand() {
    const explicit = resolveUserCommand(String(this.config.command || '').trim());
    if (explicit) {
      return explicit;
    }

    const candidates = [
      'insanely-fast-whisper',
      'mlx_whisper',
      'whisper-cli',
      'whisper',
    ];

    for (const candidate of candidates) {
      const resolved = resolveUserCommand(candidate);
      if (resolved) {
        return resolved;
      }
    }

    return '';
  }

  _buildCommandArgs(inputFile) {
    const language = String(this.config.language || 'pt').trim();
    const model = String(this.config.model || 'large-v3-turbo').trim();
    const device = String(this.config.device_id || 'mps').trim();
    const batchSize = String(this.config.batch_size || 4).trim();
    const transcriptPath = path.join(
      os.tmpdir(),
      `falcon-local-stt-out-${Date.now()}-${Math.random().toString(16).slice(2)}.json`
    );
    const configured = Array.isArray(this.config.command_args) && this.config.command_args.length
      ? this.config.command_args
      : ['{input}'];

    const args = configured.map((entry) => String(entry)
      .replaceAll('{input}', inputFile)
      .replaceAll('{language}', language)
      .replaceAll('{model}', model)
      .replaceAll('{device}', device)
      .replaceAll('{batch_size}', batchSize)
      .replaceAll('{transcript_path}', transcriptPath));

    return { args, transcriptPath };
  }

  _execCommand(command, args, transcriptPath, timeoutMs) {
    return new Promise((resolve, reject) => {
      const env = {
        ...process.env,
        PYTHONWARNINGS: process.env.PYTHONWARNINGS || 'ignore',
        MPLCONFIGDIR: process.env.MPLCONFIGDIR || path.join(os.tmpdir(), 'falcon-mpl-cache'),
      };
      execFile(command, args, {
        timeout: timeoutMs,
        maxBuffer: 1024 * 1024,
        env,
      }, (error, stdout, stderr) => {
        let transcript = String(stdout || '').trim();
        let transcriptFromFile = '';
        try {
          if (transcriptPath && fs.existsSync(transcriptPath)) {
            const parsed = JSON.parse(fs.readFileSync(transcriptPath, 'utf8'));
            if (parsed && typeof parsed.text === 'string' && parsed.text.trim()) {
              transcriptFromFile = parsed.text.trim();
            }
          }
        } catch (_error) {
          // Fall back to stdout transcript.
        } finally {
          try {
            if (transcriptPath) fs.unlinkSync(transcriptPath);
          } catch (_cleanupError) {
            // Ignore cleanup failure.
          }
        }

        if (transcriptFromFile) {
          resolve(transcriptFromFile);
          return;
        }

        if (error) {
          const timedOut = Boolean(error.killed) || String(error.signal || '').toUpperCase() === 'SIGTERM';
          const details = String(stderr || stdout || error.message || '').trim();
          const wrapped = new Error(details || `Local STT command failed: ${command}`);
          wrapped.code = timedOut ? 'LOCAL_STT_TIMEOUT' : (error.code || 'LOCAL_STT_COMMAND_FAILED');
          reject(wrapped);
          return;
        }

        resolve(transcript);
      });
    });
  }
}

module.exports = {
  LocalWhisperProvider,
};
