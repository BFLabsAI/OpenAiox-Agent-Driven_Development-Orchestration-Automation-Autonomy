'use strict';

const { GoogleSTTProvider } = require('../stt/google-provider');
const { GoogleTTSProvider } = require('../tts/google-provider');
const { LocalWhisperProvider } = require('../stt/local-whisper-provider');
const { LocalMLXTTSProvider } = require('../tts/local-mlx-provider');
const { NagaSTTProvider } = require('../stt/naga-provider');
const { NagaTTSProvider } = require('../tts/naga-provider');

function providerName(value) {
  return String(value || '').trim().toLowerCase();
}

function createSTTProvider(config = {}, options = {}) {
  const name = providerName(config.provider);
  if (['naga', 'naga_cloud', 'naga_gateway'].includes(name)) {
    return new NagaSTTProvider(config, options);
  }
  if (['local_whisper', 'mlx_whisper', 'insanely_fast_whisper', 'local', 'offline'].includes(name)) {
    return new LocalWhisperProvider(config, options);
  }
  if (['google', 'google_cloud'].includes(name)) {
    return new GoogleSTTProvider(config, options);
  }
  return new NagaSTTProvider(config, options);
}

function createTTSProvider(config = {}, options = {}) {
  const name = providerName(config.provider);
  if (['naga', 'naga_cloud', 'naga_gateway'].includes(name)) {
    return new NagaTTSProvider(config, options);
  }
  if (['mlx_audio_kokoro', 'kokoro', 'local', 'local_tts', 'offline'].includes(name)) {
    return new LocalMLXTTSProvider(config, options);
  }
  if (['google', 'google_cloud'].includes(name)) {
    return new GoogleTTSProvider(config, options);
  }
  return new NagaTTSProvider(config, options);
}

module.exports = {
  createSTTProvider,
  createTTSProvider,
};
