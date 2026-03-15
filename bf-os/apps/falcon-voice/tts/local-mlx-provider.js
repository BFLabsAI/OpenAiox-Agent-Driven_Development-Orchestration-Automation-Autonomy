'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { execFile, spawnSync } = require('child_process');

function commandExists(command) {
  if (!command) return false;
  const which = spawnSync('which', [command], { stdio: 'ignore' });
  return which.status === 0;
}

function extractPcm16FromWav(wavBuffer) {
  if (!Buffer.isBuffer(wavBuffer) || wavBuffer.length < 44) {
    return Buffer.alloc(0);
  }

  if (wavBuffer.toString('ascii', 0, 4) !== 'RIFF' || wavBuffer.toString('ascii', 8, 12) !== 'WAVE') {
    return Buffer.alloc(0);
  }

  let offset = 12;
  let format = null;
  let bitsPerSample = null;
  let channels = null;
  let dataStart = -1;
  let dataSize = 0;

  while (offset + 8 <= wavBuffer.length) {
    const id = wavBuffer.toString('ascii', offset, offset + 4);
    const size = wavBuffer.readUInt32LE(offset + 4);
    const bodyStart = offset + 8;

    if (id === 'fmt ' && size >= 16 && bodyStart + size <= wavBuffer.length) {
      format = wavBuffer.readUInt16LE(bodyStart);
      channels = wavBuffer.readUInt16LE(bodyStart + 2);
      bitsPerSample = wavBuffer.readUInt16LE(bodyStart + 14);
    }

    if (id === 'data' && bodyStart + size <= wavBuffer.length) {
      dataStart = bodyStart;
      dataSize = size;
      break;
    }

    offset = bodyStart + size + (size % 2);
  }

  if (format !== 1 || bitsPerSample !== 16 || channels !== 1 || dataStart < 0 || dataSize <= 0) {
    return Buffer.alloc(0);
  }

  return wavBuffer.subarray(dataStart, dataStart + dataSize);
}

class LocalMLXTTSProvider {
  constructor(config = {}) {
    this.config = {
      provider: 'mlx_audio_kokoro',
      model: 'mlx-community/Kokoro-82M-4bit',
      command: 'python3',
      command_args: [
        '-m',
        'mlx_audio.tts.generate',
        '--text',
        '{text}',
        '--model',
        '{model}',
        '--output',
        '{output}',
      ],
      timeout_ms: 45000,
      sample_rate_hertz: 16000,
      ...config,
    };

    this.initialized = false;
    this.mockMode = false;
  }

  async initialize() {
    if (this.initialized) {
      return;
    }

    const command = String(this.config.command || 'python3').trim();
    this.mockMode = !commandExists(command);
    this.initialized = true;
  }

  async synthesize(text, _options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    const plain = String(text || '').trim();
    if (!plain) {
      return Buffer.alloc(0);
    }

    if (this.mockMode) {
      return this._mockAudioForText(plain);
    }

    const outputPath = path.join(os.tmpdir(), `falcon-local-tts-${Date.now()}-${Math.random().toString(16).slice(2)}.wav`);
    const args = this._buildCommandArgs(plain, outputPath);

    try {
      try {
        await this._execCommand(String(this.config.command), args, Number(this.config.timeout_ms) || 45000);
      } catch (_error) {
        return this._mockAudioForText(plain);
      }

      try {
        const wav = fs.readFileSync(outputPath);
        const pcm = extractPcm16FromWav(wav);
        return pcm.length ? pcm : this._mockAudioForText(plain);
      } catch (_error) {
        return this._mockAudioForText(plain);
      }
    } finally {
      try {
        fs.unlinkSync(outputPath);
      } catch (_error) {
        // Ignore cleanup failure.
      }
    }
  }

  async synthesizeSSML(ssml, options = {}) {
    const textOnly = String(ssml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return this.synthesize(textOnly, options);
  }

  async close() {
    this.initialized = false;
    this.mockMode = false;
  }

  _buildCommandArgs(text, outputPath) {
    const model = String(this.config.model || 'mlx-community/Kokoro-82M-4bit').trim();
    return (Array.isArray(this.config.command_args) ? this.config.command_args : []).map((entry) => String(entry)
      .replaceAll('{text}', text)
      .replaceAll('{model}', model)
      .replaceAll('{output}', outputPath));
  }

  _execCommand(command, args, timeoutMs) {
    return new Promise((resolve, reject) => {
      execFile(command, args, {
        timeout: timeoutMs,
        maxBuffer: 1024 * 1024,
      }, (error, stdout, stderr) => {
        if (error) {
          const details = String(stderr || stdout || error.message || '').trim();
          const wrapped = new Error(details || `Local TTS command failed: ${command}`);
          wrapped.code = error.code || 'LOCAL_TTS_COMMAND_FAILED';
          reject(wrapped);
          return;
        }
        resolve();
      });
    });
  }

  _mockAudioForText(text) {
    const sampleRate = Math.max(8000, Number(this.config.sample_rate_hertz) || 16000);
    const chars = Math.max(1, String(text).length);
    const durationMs = Math.min(3000, Math.max(180, chars * 35));
    const samples = Math.floor((durationMs / 1000) * sampleRate);
    return Buffer.alloc(samples * 2);
  }
}

module.exports = {
  LocalMLXTTSProvider,
};
