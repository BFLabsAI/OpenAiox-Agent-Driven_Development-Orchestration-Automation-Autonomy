'use strict';

class NagaTTSProvider {
  constructor(config = {}, options = {}) {
    this.config = {
      provider: 'naga_cloud',
      api_base_url: 'https://api.naga.ac/v1',
      model: 'gpt-4o-mini-tts:free',
      naga_voice: 'alloy',
      response_format: 'pcm',
      output_mime_type: 'audio/pcm;rate=24000',
      timeout_ms: 45000,
      ...config,
    };

    this.env = options.env || process.env;
    this.fetchImpl = options.fetchImpl || globalThis.fetch;
    this.initialized = false;
  }

  async initialize() {
    if (this.initialized) return;
    if (typeof this.fetchImpl !== 'function') {
      const error = new Error('Fetch API unavailable for Naga TTS provider');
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

  async synthesize(text, options = {}) {
    if (!this.initialized) {
      await this.initialize();
    }

    const input = String(text || '').trim();
    if (!input) {
      return Buffer.alloc(0);
    }

    const apiKey = this._resolveApiKey();
    const baseUrl = this._resolveBaseUrl();
    const payload = {
      model: String(options.model || this.config.model || 'gpt-4o-mini-tts:free'),
      input,
      voice: String(options.voice || this.config.naga_voice || 'alloy'),
      response_format: String(options.response_format || this.config.response_format || 'pcm'),
    };

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), Math.max(5000, Number(this.config.timeout_ms) || 45000));

    let response;
    try {
      response = await this.fetchImpl(`${baseUrl}/audio/speech`, {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
        signal: controller.signal,
      });
    } catch (error) {
      const wrapped = new Error(error && error.name === 'AbortError'
        ? 'Naga TTS request timed out'
        : `Naga TTS network error: ${error.message || String(error)}`);
      wrapped.code = error && error.name === 'AbortError' ? 'NAGA_TTS_TIMEOUT' : 'NAGA_TTS_NETWORK_ERROR';
      throw wrapped;
    } finally {
      clearTimeout(timeout);
    }

    if (!response.ok) {
      const raw = await response.text();
      let payloadError = null;
      try {
        const parsed = raw ? JSON.parse(raw) : null;
        payloadError = parsed && parsed.error && parsed.error.message ? parsed.error.message : null;
      } catch (_error) {
        payloadError = null;
      }
      const error = new Error(`Naga TTS failed: ${payloadError || raw || `HTTP ${response.status}`}`);
      error.code = 'NAGA_TTS_HTTP_ERROR';
      error.status = response.status;
      throw error;
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    return audioBuffer;
  }

  async synthesizeSSML(ssml, options = {}) {
    const textOnly = String(ssml || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
    return this.synthesize(textOnly, options);
  }

  getOutputMimeType() {
    return String(this.config.output_mime_type || 'audio/pcm;rate=24000');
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
  NagaTTSProvider,
};
