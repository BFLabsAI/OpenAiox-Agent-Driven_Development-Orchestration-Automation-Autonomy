'use strict';

const fs = require('fs');
const { Duplex } = require('stream');

class NullRecognitionStream extends Duplex {
  constructor() {
    super({ readableObjectMode: true });
  }

  _read() {}

  _write(_chunk, _encoding, callback) {
    callback();
  }
}

class GoogleSTTProvider {
  constructor(config = {}) {
    this.config = {
      provider: 'google_cloud',
      model: 'chirp_2',
      language: 'pt-BR',
      encoding: 'LINEAR16',
      sample_rate: 16000,
      enable_automatic_punctuation: true,
      enable_speaker_diarization: false,
      streaming_config: {
        interim_results: true,
        single_utterance: false,
      },
      ...config,
    };

    this.client = null;
    this.initialized = false;
    this.mockMode = false;
  }

  async initialize() {
    if (this.initialized) {
      return;
    }

    const Speech = this._loadSpeechClient();
    if (!Speech) {
      this.mockMode = true;
      this.initialized = true;
      return;
    }

    this.client = new Speech.SpeechClient();
    this.initialized = true;
  }

  async createStreamingRecognition() {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.client || this.mockMode) {
      return new NullRecognitionStream();
    }

    const request = {
      config: {
        encoding: this.config.encoding,
        sampleRateHertz: this.config.sample_rate,
        languageCode: this.config.language,
        model: this.config.model,
        enableAutomaticPunctuation: Boolean(this.config.enable_automatic_punctuation),
        diarizationConfig: {
          enableSpeakerDiarization: Boolean(this.config.enable_speaker_diarization),
        },
      },
      interimResults: Boolean(this.config.streaming_config && this.config.streaming_config.interim_results),
      singleUtterance: Boolean(this.config.streaming_config && this.config.streaming_config.single_utterance),
    };

    return this.client.streamingRecognize(request);
  }

  async transcribeFile(filePath) {
    if (!this.initialized) {
      await this.initialize();
    }

    if (!this.client || this.mockMode) {
      return {
        transcript: '',
        isFinal: true,
        confidence: 0,
        languageCode: this.config.language,
      };
    }

    const audioBytes = fs.readFileSync(filePath).toString('base64');
    const [response] = await this.client.recognize({
      audio: { content: audioBytes },
      config: {
        encoding: this.config.encoding,
        sampleRateHertz: this.config.sample_rate,
        languageCode: this.config.language,
        model: this.config.model,
        enableAutomaticPunctuation: Boolean(this.config.enable_automatic_punctuation),
      },
    });

    const alternatives = response.results
      .map((result) => result.alternatives && result.alternatives[0])
      .filter(Boolean);

    const transcript = alternatives.map((alt) => alt.transcript).join(' ').trim();
    const confidence = alternatives.length
      ? alternatives.reduce((sum, alt) => sum + (alt.confidence || 0), 0) / alternatives.length
      : 0;

    return {
      transcript,
      isFinal: true,
      confidence,
      languageCode: this.config.language,
    };
  }

  async close() {
    if (!this.initialized) {
      return;
    }

    if (this.client && typeof this.client.close === 'function') {
      await this.client.close();
    }

    this.client = null;
    this.initialized = false;
    this.mockMode = false;
  }

  _loadSpeechClient() {
    try {
      return require('@google-cloud/speech');
    } catch (error) {
      if (error && error.code === 'MODULE_NOT_FOUND') {
        return null;
      }
      throw error;
    }
  }
}

module.exports = {
  GoogleSTTProvider,
};
