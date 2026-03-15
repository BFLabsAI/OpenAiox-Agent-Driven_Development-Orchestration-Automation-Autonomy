'use strict';

const { EventEmitter } = require('events');
const { Readable } = require('stream');

class AudioPlayback extends EventEmitter {
  constructor(config = {}) {
    super();
    this.config = {
      output_device: 'default',
      sample_rate: 16000,
      channels: 1,
      bit_depth: 16,
      volume: 1.0,
      ...config,
    };

    this.volume = this._clampVolume(this.config.volume);
    this.queueItems = [];
    this.processingQueue = false;
    this.currentSpeaker = null;
    this.currentStream = null;
    this.paused = false;
    this.playing = false;
  }

  async play(audioBuffer) {
    if (!Buffer.isBuffer(audioBuffer)) {
      throw new TypeError('AudioPlayback.play expects a Buffer');
    }

    return new Promise((resolve, reject) => {
      this.queueItems.push({ type: 'buffer', payload: audioBuffer, resolve, reject });
      this._processQueue();
    });
  }

  async playStream(stream) {
    if (!stream || typeof stream.pipe !== 'function') {
      throw new TypeError('AudioPlayback.playStream expects a readable stream');
    }

    return new Promise((resolve, reject) => {
      this.queueItems.push({ type: 'stream', payload: stream, resolve, reject });
      this._processQueue();
    });
  }

  queue(audioBuffer) {
    return this.play(audioBuffer);
  }

  clearQueue() {
    const pending = this.queueItems.splice(0, this.queueItems.length);
    for (const item of pending) {
      item.reject(new Error('Playback queue cleared'));
    }
  }

  getQueueLength() {
    return this.queueItems.length;
  }

  stop() {
    if (this.currentStream) {
      this.currentStream.unpipe();
      this.currentStream.destroy();
      this.currentStream = null;
    }

    if (this.currentSpeaker) {
      try {
        this.currentSpeaker.end();
      } catch (error) {
        this.emit('error', error);
      }
      this.currentSpeaker = null;
    }

    this.playing = false;
    this.processingQueue = false;
    this.emit('stopped');
  }

  interrupt() {
    this.stop();
    this.clearQueue();
    this.emit('interrupted');
  }

  pause() {
    this.paused = true;
    if (this.currentStream && typeof this.currentStream.pause === 'function') {
      this.currentStream.pause();
    }
  }

  resume() {
    this.paused = false;
    if (this.currentStream && typeof this.currentStream.resume === 'function') {
      this.currentStream.resume();
    }
  }

  isPlaying() {
    return this.playing;
  }

  setVolume(level) {
    this.volume = this._clampVolume(level);
  }

  async _processQueue() {
    if (this.processingQueue) {
      return;
    }

    this.processingQueue = true;
    while (this.queueItems.length > 0) {
      const item = this.queueItems.shift();

      try {
        if (item.type === 'buffer') {
          await this._playBufferNow(item.payload);
        } else {
          await this._playStreamNow(item.payload);
        }
        item.resolve();
      } catch (error) {
        item.reject(error);
        this.emit('error', error);
      }
    }

    this.processingQueue = false;
  }

  _playBufferNow(audioBuffer) {
    const normalized = this.volume < 1 ? this._applyVolume(audioBuffer, this.volume) : audioBuffer;
    const source = Readable.from([normalized]);
    return this._playStreamNow(source);
  }

  _playStreamNow(stream) {
    return new Promise((resolve, reject) => {
      this.currentStream = stream;
      this.playing = true;
      this.emit('start');

      const Speaker = this._loadSpeaker();
      if (!Speaker) {
        this._consumeStreamFallback(stream)
          .then(() => {
            this.playing = false;
            this.currentStream = null;
            this.emit('end', { fallback: true });
            resolve();
          })
          .catch((error) => {
            this.playing = false;
            this.currentStream = null;
            reject(error);
          });
        return;
      }

      let settled = false;
      const done = (error) => {
        if (settled) {
          return;
        }
        settled = true;
        this.playing = false;
        this.currentStream = null;
        this.currentSpeaker = null;

        if (error) {
          reject(error);
        } else {
          this.emit('end', { fallback: false });
          resolve();
        }
      };

      try {
        this.currentSpeaker = new Speaker({
          channels: this.config.channels,
          bitDepth: this.config.bit_depth,
          sampleRate: this.config.sample_rate,
          signed: true,
          float: false,
          device: this.config.output_device,
        });

        this.currentSpeaker.on('error', (error) => done(error));
        stream.on('error', (error) => done(error));

        stream.pipe(this.currentSpeaker);
        stream.on('end', () => done());
      } catch (error) {
        done(error);
      }
    });
  }

  _loadSpeaker() {
    try {
      return require('speaker');
    } catch (error) {
      if (error && error.code !== 'MODULE_NOT_FOUND') {
        this.emit('error', error);
      }
      return null;
    }
  }

  _consumeStreamFallback(stream) {
    return new Promise((resolve, reject) => {
      let bytes = 0;
      stream.on('data', (chunk) => {
        bytes += chunk.length;
      });
      stream.on('error', reject);
      stream.on('end', () => {
        const bytesPerSecond = this.config.sample_rate * this.config.channels * (this.config.bit_depth / 8);
        const durationMs = bytesPerSecond > 0 ? Math.max(10, Math.floor((bytes / bytesPerSecond) * 1000)) : 50;
        setTimeout(resolve, durationMs);
      });
    });
  }

  _applyVolume(buffer, volume) {
    if (!Buffer.isBuffer(buffer)) {
      return buffer;
    }

    const out = Buffer.from(buffer);
    for (let i = 0; i + 1 < out.length; i += 2) {
      const sample = out.readInt16LE(i);
      const scaled = Math.max(-32768, Math.min(32767, Math.round(sample * volume)));
      out.writeInt16LE(scaled, i);
    }

    return out;
  }

  _clampVolume(level) {
    const num = Number(level);
    if (!Number.isFinite(num)) {
      return 1;
    }
    return Math.max(0, Math.min(1, num));
  }
}

module.exports = {
  AudioPlayback,
};
