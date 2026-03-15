'use strict';

class GoogleTTSProvider {
  constructor(config = {}) {
    this.config = {
      provider: 'google_cloud',
      voice: {
        language_code: 'pt-BR',
        name: 'pt-BR-Neural2-B',
        ssml_gender: 'MALE',
      },
      audio_encoding: 'LINEAR16',
      speaking_rate: 1,
      pitch: 0,
      volume_gain_db: 0,
      sample_rate_hertz: 16000,
      ...config,
    };

    this.client = null;
    this.initialized = false;
    this.mockMode = false;
    this.cache = new Map();
    this.maxCacheEntries = 128;
    this.queue = Promise.resolve();
  }

  async initialize() {
    if (this.initialized) {
      return;
    }

    const TTS = this._loadTTSClient();
    if (!TTS) {
      this.mockMode = true;
      this.initialized = true;
      return;
    }

    this.client = new TTS.TextToSpeechClient();
    this.initialized = true;
  }

  async synthesize(text, options = {}) {
    return this._enqueue(async () => {
      if (!this.initialized) {
        await this.initialize();
      }

      const plainText = String(text || '').trim();
      if (!plainText) {
        return Buffer.alloc(0);
      }

      const cacheKey = this._cacheKey('text', plainText, options);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return Buffer.from(cached);
      }

      const chunks = this._chunkTextByBytes(plainText, 4800);
      const buffers = [];
      for (const chunk of chunks) {
        const result = this.mockMode
          ? this._mockAudioForText(chunk)
          : await this._synthesizeChunk({ text: chunk }, options);
        buffers.push(result);
      }

      const output = Buffer.concat(buffers);
      this._storeCache(cacheKey, output);
      return output;
    });
  }

  async synthesizeSSML(ssml, options = {}) {
    return this._enqueue(async () => {
      if (!this.initialized) {
        await this.initialize();
      }

      const normalizedSSML = this._normalizeSSML(ssml);
      const cacheKey = this._cacheKey('ssml', normalizedSSML, options);
      const cached = this.cache.get(cacheKey);
      if (cached) {
        return Buffer.from(cached);
      }

      const output = this.mockMode
        ? this._mockAudioForText(normalizedSSML)
        : await this._synthesizeChunk({ ssml: normalizedSSML }, options);

      this._storeCache(cacheKey, output);
      return output;
    });
  }

  async close() {
    if (this.client && typeof this.client.close === 'function') {
      await this.client.close();
    }

    this.client = null;
    this.initialized = false;
    this.mockMode = false;
    this.cache.clear();
    this.queue = Promise.resolve();
  }

  _enqueue(fn) {
    const next = this.queue.then(fn, fn);
    this.queue = next.catch(() => {});
    return next;
  }

  async _synthesizeChunk(input, options) {
    const voiceOptions = {
      languageCode: options.language_code || this.config.voice.language_code,
      name: options.voice_name || this.config.voice.name,
      ssmlGender: options.ssml_gender || this.config.voice.ssml_gender,
    };

    const audioConfig = {
      audioEncoding: options.audio_encoding || this.config.audio_encoding,
      speakingRate: this._asNumber(options.speaking_rate, this.config.speaking_rate),
      pitch: this._asNumber(options.pitch, this.config.pitch),
      volumeGainDb: this._asNumber(options.volume_gain_db, this.config.volume_gain_db),
      sampleRateHertz: Math.round(this._asNumber(options.sample_rate_hertz, this.config.sample_rate_hertz)),
    };

    const [response] = await this.client.synthesizeSpeech({
      input,
      voice: voiceOptions,
      audioConfig,
    });

    return Buffer.from(response.audioContent || '');
  }

  _normalizeSSML(ssml) {
    const raw = String(ssml || '').trim();
    if (!raw) {
      return '<speak></speak>';
    }

    if (raw.startsWith('<speak>') && raw.endsWith('</speak>')) {
      return raw;
    }

    return `<speak>${raw}</speak>`;
  }

  _chunkTextByBytes(text, maxBytes) {
    const words = text.split(/\s+/).filter(Boolean);
    const chunks = [];
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (Buffer.byteLength(candidate, 'utf8') > maxBytes && current) {
        chunks.push(current);
        current = word;
      } else {
        current = candidate;
      }
    }

    if (current) {
      chunks.push(current);
    }

    if (chunks.length === 0) {
      chunks.push(text);
    }

    return chunks;
  }

  _mockAudioForText(text) {
    const sampleRate = Math.max(8000, Number(this.config.sample_rate_hertz) || 16000);
    const chars = Math.max(1, String(text).length);
    const durationMs = Math.min(3000, Math.max(180, chars * 35));
    const samples = Math.floor((durationMs / 1000) * sampleRate);
    return Buffer.alloc(samples * 2);
  }

  _cacheKey(kind, input, options) {
    const stableOptions = JSON.stringify(options || {});
    return `${kind}:${input}:${stableOptions}`;
  }

  _storeCache(key, buffer) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    }

    this.cache.set(key, Buffer.from(buffer));

    if (this.cache.size > this.maxCacheEntries) {
      const firstKey = this.cache.keys().next().value;
      this.cache.delete(firstKey);
    }
  }

  _asNumber(value, fallback) {
    const num = Number(value);
    return Number.isFinite(num) ? num : Number(fallback);
  }

  _loadTTSClient() {
    try {
      return require('@google-cloud/text-to-speech');
    } catch (error) {
      if (error && error.code === 'MODULE_NOT_FOUND') {
        return null;
      }
      throw error;
    }
  }
}

module.exports = {
  GoogleTTSProvider,
};
