'use strict';

const { EventEmitter } = require('events');
const { PassThrough } = require('stream');

class AudioCapture extends EventEmitter {
  constructor(config = {}) {
    super();
    this.config = {
      input_device: 'default',
      sample_rate: 16000,
      channels: 1,
      bit_depth: 16,
      buffer_size: 4096,
      ...config,
    };

    this.captureStream = new PassThrough();
    this.micInstance = null;
    this.audioInputStream = null;
    this.started = false;
    this.paused = false;
    this.fallbackInterval = null;
  }

  async start() {
    if (this.started) {
      return;
    }

    this.started = true;
    this.paused = false;

    const micFactory = this._loadMicFactory();
    if (!micFactory) {
      this._startFallbackCapture();
      this.emit('start', { fallback: true });
      return;
    }

    try {
      this.micInstance = micFactory({
        rate: String(this.config.sample_rate),
        channels: String(this.config.channels),
        bitwidth: String(this.config.bit_depth),
        encoding: 'signed-integer',
        endian: 'little',
        device: this.config.input_device,
        fileType: 'raw',
        exitOnSilence: 0,
        frames: this.config.buffer_size,
      });

      this.audioInputStream = this.micInstance.getAudioStream();

      this.audioInputStream.on('data', (chunk) => {
        if (this.paused || !this.started) {
          return;
        }
        this.captureStream.write(chunk);
        this.emit('data', chunk);
      });

      this.audioInputStream.on('error', (error) => {
        const normalized = this._normalizeMicError(error);
        this.emit('error', normalized);
      });

      this.audioInputStream.on('startComplete', () => {
        this.emit('start', { fallback: false });
      });

      this.audioInputStream.on('stopComplete', () => {
        this.emit('stop');
      });

      this.micInstance.start();
    } catch (error) {
      this.started = false;
      const normalized = this._normalizeMicError(error);
      this.emit('error', normalized);
      throw normalized;
    }
  }

  async stop() {
    if (!this.started) {
      return;
    }

    this.started = false;
    this.paused = false;

    if (this.fallbackInterval) {
      clearInterval(this.fallbackInterval);
      this.fallbackInterval = null;
    }

    if (this.micInstance) {
      try {
        this.micInstance.stop();
      } catch (error) {
        this.emit('error', this._normalizeMicError(error));
      }
    }

    this.micInstance = null;
    this.audioInputStream = null;
    this.emit('stop');
  }

  pause() {
    this.paused = true;
  }

  resume() {
    this.paused = false;
  }

  isCapturing() {
    return this.started && !this.paused;
  }

  pipe(destination, options) {
    return this.captureStream.pipe(destination, options);
  }

  unpipe(destination) {
    return this.captureStream.unpipe(destination);
  }

  _loadMicFactory() {
    try {
      return require('mic');
    } catch (error) {
      if (error && error.code !== 'MODULE_NOT_FOUND') {
        this.emit('error', this._normalizeMicError(error));
      }
      return null;
    }
  }

  _startFallbackCapture() {
    const bytesPerSample = Math.max(1, Math.floor(this.config.bit_depth / 8));
    const frameBytes = Math.max(2, this.config.buffer_size) * Math.max(1, this.config.channels) * bytesPerSample;
    const intervalMs = Math.max(20, Math.floor((this.config.buffer_size / this.config.sample_rate) * 1000));

    this.fallbackInterval = setInterval(() => {
      if (!this.started || this.paused) {
        return;
      }

      const chunk = Buffer.alloc(frameBytes);
      this.captureStream.write(chunk);
      this.emit('data', chunk);
    }, intervalMs);
  }

  _normalizeMicError(error) {
    const message = (error && error.message ? error.message : String(error)).toLowerCase();
    let code = 'MIC_ERROR';

    if (message.includes('permission')) {
      code = 'MIC_PERMISSION_DENIED';
    } else if (message.includes('busy') || message.includes('in use')) {
      code = 'MIC_DEVICE_BUSY';
    } else if (message.includes('not found') || message.includes('no default input')) {
      code = 'MIC_NOT_FOUND';
    } else if (message.includes('format')) {
      code = 'MIC_FORMAT_ERROR';
    }

    const wrapped = new Error(error && error.message ? error.message : 'Microphone capture error');
    wrapped.code = code;
    wrapped.cause = error;
    return wrapped;
  }
}

module.exports = {
  AudioCapture,
};
