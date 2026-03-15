'use strict';

const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');

const APP_ROOT = path.resolve(__dirname, '..');
const CORE_CONFIG_PATH = path.resolve(APP_ROOT, '..', '..', '.aiox-core', 'core-config.yaml');

function getDefaultConfig() {
  return {
    voice: {
      enabled: true,
      cloud: {
        consent_required: true,
        consent_granted: false,
      },
      wake_word: 'olá falcon',
      wake_word_variations: ['olá falcon', 'oi falcon', 'hey falcon', 'falcon'],
      stt: {
        provider: 'naga_cloud',
        api_base_url: 'https://api.naga.ac/v1',
        model: 'whisper-large-v3:free',
        language: 'pt-BR',
        encoding: 'LINEAR16',
        sample_rate: 16000,
        enable_automatic_punctuation: true,
        enable_speaker_diarization: false,
        timeout_ms: 45000,
        chunk_ms: 6000,
        min_chunk_ms: 2500,
        streaming_config: {
          interim_results: true,
          single_utterance: false,
        },
      },
      tts: {
        provider: 'naga_cloud',
        api_base_url: 'https://api.naga.ac/v1',
        model: 'gpt-4o-mini-tts:free',
        naga_voice: 'alloy',
        response_format: 'pcm',
        output_mime_type: 'audio/pcm;rate=24000',
        timeout_ms: 45000,
        voice: {
          language_code: 'pt-BR',
          name: 'pt-BR-Neural2-B',
          ssml_gender: 'MALE',
        },
        audio_encoding: 'LINEAR16',
        speaking_rate: 1.0,
        pitch: 0.0,
        volume_gain_db: 0.0,
        sample_rate_hertz: 24000,
      },
      live: {
        enabled: false,
        provider: 'gemini_live',
        model: 'gemini-2.5-flash-native-audio-preview-12-2025',
        ws_endpoint: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1beta.GenerativeService.BidiGenerateContent',
        input_mime_type: 'audio/pcm;rate=16000',
        response_modalities: ['AUDIO'],
      },
      agent: {
        memory: {
          type: 'buffer',
          max_tokens: 4000,
          persistence: {
            enabled: false,
            root_dir: APP_ROOT,
            storage_dir: path.join(APP_ROOT, 'data', 'memory'),
            file_mode: 0o600,
            dir_mode: 0o700,
          },
        },
        transcript_sanitization: {
          enabled: true,
        },
        command_guard: {
          enabled: true,
          require_confirmation: true,
          allowlist: {
            aiox: ['status', 'workers list', 'qa run'],
            exec: ['node', 'npm', 'pnpm', 'yarn', 'git', 'ls', 'pwd', 'cat', 'echo', 'rg'],
          },
        },
        planning: {
          type: 'react',
          max_iterations: 5,
          verbose: true,
        },
      },
      audio: {
        input_device: 'default',
        output_device: 'default',
        sample_rate: 16000,
        channels: 1,
        bit_depth: 16,
        buffer_size: 4096,
        volume: 1.0,
      },
      behavior: {
        continuous_listening: true,
        interrupt_on_speech: true,
        silence_timeout: 2000,
      },
    },
  };
}

function deepMerge(target, source) {
  if (!source || typeof source !== 'object') {
    return target;
  }

  const out = { ...target };
  for (const [key, value] of Object.entries(source)) {
    if (Array.isArray(value)) {
      out[key] = [...value];
      continue;
    }

    if (value && typeof value === 'object') {
      const base = target && typeof target[key] === 'object' && !Array.isArray(target[key])
        ? target[key]
        : {};
      out[key] = deepMerge(base, value);
      continue;
    }

    out[key] = value;
  }

  return out;
}

function loadYamlIfExists(filePath) {
  try {
    if (!fs.existsSync(filePath)) {
      return {};
    }

    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = yaml.load(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch (error) {
    const err = new Error(`Failed to parse YAML at ${filePath}: ${error.message}`);
    err.code = 'FALCON_CONFIG_PARSE_ERROR';
    throw err;
  }
}

function parseBoolean(value) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  const normalized = String(value).trim().toLowerCase();
  if (['1', 'true', 'yes', 'on'].includes(normalized)) {
    return true;
  }
  if (['0', 'false', 'no', 'off'].includes(normalized)) {
    return false;
  }

  return undefined;
}

function parseNumber(value) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const num = Number(value);
  return Number.isFinite(num) ? num : undefined;
}

function parseMode(value) {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }

  const raw = String(value).trim();
  if (/^0?[0-7]{3}$/.test(raw)) {
    return parseInt(raw, 8);
  }

  const num = Number(raw);
  if (!Number.isInteger(num) || num < 0 || num > 0o777) {
    return undefined;
  }
  return num;
}

function isWithinScope(baseDir, targetDir) {
  const baseResolved = path.resolve(String(baseDir || ''));
  const targetResolved = path.resolve(String(targetDir || ''));
  const relative = path.relative(baseResolved, targetResolved);
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}

function parseStringArray(value) {
  if (!value) {
    return undefined;
  }

  if (Array.isArray(value)) {
    return value.map((entry) => String(entry).trim()).filter(Boolean);
  }

  return String(value)
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function envOverridesFromProcess(env) {
  const overrides = { voice: {} };

  const enabled = parseBoolean(env.FALCON_VOICE_ENABLED);
  if (enabled !== undefined) {
    overrides.voice.enabled = enabled;
  }

  const cloud = {};
  const cloudConsentRequired = parseBoolean(env.FALCON_CLOUD_CONSENT_REQUIRED);
  if (cloudConsentRequired !== undefined) {
    cloud.consent_required = cloudConsentRequired;
  }
  const cloudConsentGranted = parseBoolean(
    env.FALCON_CLOUD_CONSENT_GRANTED !== undefined
      ? env.FALCON_CLOUD_CONSENT_GRANTED
      : env.FALCON_CLOUD_CONSENT
  );
  if (cloudConsentGranted !== undefined) {
    cloud.consent_granted = cloudConsentGranted;
  }
  if (Object.keys(cloud).length) {
    overrides.voice.cloud = cloud;
  }

  if (env.FALCON_WAKE_WORD) {
    overrides.voice.wake_word = String(env.FALCON_WAKE_WORD).trim();
  }

  const wakeVariations = parseStringArray(env.FALCON_WAKE_WORD_VARIATIONS);
  if (wakeVariations && wakeVariations.length) {
    overrides.voice.wake_word_variations = wakeVariations;
  }

  const stt = {};
  if (env.FALCON_STT_PROVIDER) stt.provider = env.FALCON_STT_PROVIDER;
  if (env.FALCON_STT_API_BASE_URL) stt.api_base_url = env.FALCON_STT_API_BASE_URL;
  if (env.FALCON_STT_MODEL) stt.model = env.FALCON_STT_MODEL;
  if (env.FALCON_STT_LANGUAGE) stt.language = env.FALCON_STT_LANGUAGE;
  if (env.FALCON_STT_ENCODING) stt.encoding = env.FALCON_STT_ENCODING;
  if (env.FALCON_STT_COMMAND) stt.command = env.FALCON_STT_COMMAND;
  const sttCommandArgs = parseStringArray(env.FALCON_STT_COMMAND_ARGS);
  if (sttCommandArgs && sttCommandArgs.length) stt.command_args = sttCommandArgs;
  if (env.FALCON_STT_DEVICE_ID) stt.device_id = env.FALCON_STT_DEVICE_ID;
  const sttBatchSize = parseNumber(env.FALCON_STT_BATCH_SIZE);
  if (sttBatchSize !== undefined) stt.batch_size = sttBatchSize;
  const sttTimeout = parseNumber(env.FALCON_STT_TIMEOUT_MS);
  if (sttTimeout !== undefined) stt.timeout_ms = sttTimeout;
  const sttChunkMs = parseNumber(env.FALCON_STT_CHUNK_MS);
  if (sttChunkMs !== undefined) stt.chunk_ms = sttChunkMs;
  const sttMinChunkMs = parseNumber(env.FALCON_STT_MIN_CHUNK_MS);
  if (sttMinChunkMs !== undefined) stt.min_chunk_ms = sttMinChunkMs;
  const sttRate = parseNumber(env.FALCON_STT_SAMPLE_RATE);
  if (sttRate !== undefined) stt.sample_rate = sttRate;
  const sttPunc = parseBoolean(env.FALCON_STT_AUTO_PUNCTUATION);
  if (sttPunc !== undefined) stt.enable_automatic_punctuation = sttPunc;
  if (Object.keys(stt).length) {
    overrides.voice.stt = stt;
  }

  const tts = {};
  if (env.FALCON_TTS_PROVIDER) tts.provider = env.FALCON_TTS_PROVIDER;
  if (env.FALCON_TTS_API_BASE_URL) tts.api_base_url = env.FALCON_TTS_API_BASE_URL;
  if (env.FALCON_TTS_MODEL) tts.model = env.FALCON_TTS_MODEL;
  if (env.FALCON_TTS_VOICE) tts.naga_voice = env.FALCON_TTS_VOICE;
  if (env.FALCON_TTS_RESPONSE_FORMAT) tts.response_format = env.FALCON_TTS_RESPONSE_FORMAT;
  if (env.FALCON_TTS_OUTPUT_MIME_TYPE) tts.output_mime_type = env.FALCON_TTS_OUTPUT_MIME_TYPE;
  if (env.FALCON_TTS_COMMAND) tts.command = env.FALCON_TTS_COMMAND;
  const ttsCommandArgs = parseStringArray(env.FALCON_TTS_COMMAND_ARGS);
  if (ttsCommandArgs && ttsCommandArgs.length) tts.command_args = ttsCommandArgs;
  if (env.FALCON_TTS_AUDIO_ENCODING) tts.audio_encoding = env.FALCON_TTS_AUDIO_ENCODING;
  const speakingRate = parseNumber(env.FALCON_TTS_SPEAKING_RATE);
  if (speakingRate !== undefined) tts.speaking_rate = speakingRate;
  const pitch = parseNumber(env.FALCON_TTS_PITCH);
  if (pitch !== undefined) tts.pitch = pitch;
  const volumeGain = parseNumber(env.FALCON_TTS_VOLUME_GAIN_DB);
  if (volumeGain !== undefined) tts.volume_gain_db = volumeGain;
  const ttsRate = parseNumber(env.FALCON_TTS_SAMPLE_RATE_HERTZ);
  if (ttsRate !== undefined) tts.sample_rate_hertz = ttsRate;

  const voice = {};
  if (env.FALCON_TTS_VOICE_LANGUAGE_CODE) voice.language_code = env.FALCON_TTS_VOICE_LANGUAGE_CODE;
  if (env.FALCON_TTS_VOICE_NAME) voice.name = env.FALCON_TTS_VOICE_NAME;
  if (env.FALCON_TTS_VOICE_GENDER) voice.ssml_gender = env.FALCON_TTS_VOICE_GENDER;
  if (Object.keys(voice).length) tts.voice = voice;

  if (Object.keys(tts).length) {
    overrides.voice.tts = tts;
  }

  const live = {};
  const liveEnabled = parseBoolean(env.FALCON_LIVE_ENABLED);
  if (liveEnabled !== undefined) live.enabled = liveEnabled;
  if (env.FALCON_LIVE_MODEL) live.model = String(env.FALCON_LIVE_MODEL).trim();
  if (env.FALCON_LIVE_WS_ENDPOINT) live.ws_endpoint = String(env.FALCON_LIVE_WS_ENDPOINT).trim();
  if (env.FALCON_LIVE_INPUT_MIME_TYPE) live.input_mime_type = String(env.FALCON_LIVE_INPUT_MIME_TYPE).trim();
  if (Object.keys(live).length) {
    overrides.voice.live = live;
  }

  const audio = {};
  if (env.FALCON_AUDIO_INPUT_DEVICE) audio.input_device = env.FALCON_AUDIO_INPUT_DEVICE;
  if (env.FALCON_AUDIO_OUTPUT_DEVICE) audio.output_device = env.FALCON_AUDIO_OUTPUT_DEVICE;
  const audioRate = parseNumber(env.FALCON_AUDIO_SAMPLE_RATE);
  if (audioRate !== undefined) audio.sample_rate = audioRate;
  const audioChannels = parseNumber(env.FALCON_AUDIO_CHANNELS);
  if (audioChannels !== undefined) audio.channels = audioChannels;
  const audioBitDepth = parseNumber(env.FALCON_AUDIO_BIT_DEPTH);
  if (audioBitDepth !== undefined) audio.bit_depth = audioBitDepth;
  const audioBuffer = parseNumber(env.FALCON_AUDIO_BUFFER_SIZE);
  if (audioBuffer !== undefined) audio.buffer_size = audioBuffer;
  const volume = parseNumber(env.FALCON_AUDIO_VOLUME);
  if (volume !== undefined) audio.volume = volume;
  if (Object.keys(audio).length) {
    overrides.voice.audio = audio;
  }

  const behavior = {};
  const continuous = parseBoolean(env.FALCON_BEHAVIOR_CONTINUOUS_LISTENING);
  if (continuous !== undefined) behavior.continuous_listening = continuous;
  const interrupt = parseBoolean(env.FALCON_BEHAVIOR_INTERRUPT_ON_SPEECH);
  if (interrupt !== undefined) behavior.interrupt_on_speech = interrupt;
  const silence = parseNumber(env.FALCON_BEHAVIOR_SILENCE_TIMEOUT);
  if (silence !== undefined) behavior.silence_timeout = silence;
  if (Object.keys(behavior).length) {
    overrides.voice.behavior = behavior;
  }

  const agent = {};
  const memory = {};
  const persistence = {};
  const persistenceEnabled = parseBoolean(env.FALCON_MEMORY_PERSISTENCE_ENABLED);
  if (persistenceEnabled !== undefined) persistence.enabled = persistenceEnabled;
  if (env.FALCON_MEMORY_PERSISTENCE_ROOT_DIR) persistence.root_dir = env.FALCON_MEMORY_PERSISTENCE_ROOT_DIR;
  if (env.FALCON_MEMORY_STORAGE_DIR) persistence.storage_dir = env.FALCON_MEMORY_STORAGE_DIR;
  const memoryFileMode = parseMode(env.FALCON_MEMORY_FILE_MODE);
  if (memoryFileMode !== undefined) persistence.file_mode = memoryFileMode;
  const memoryDirMode = parseMode(env.FALCON_MEMORY_DIR_MODE);
  if (memoryDirMode !== undefined) persistence.dir_mode = memoryDirMode;
  if (Object.keys(persistence).length) memory.persistence = persistence;
  if (Object.keys(memory).length) agent.memory = memory;

  const transcriptSanitization = {};
  const sanitizationEnabled = parseBoolean(env.FALCON_TRANSCRIPT_SANITIZATION_ENABLED);
  if (sanitizationEnabled !== undefined) transcriptSanitization.enabled = sanitizationEnabled;
  if (Object.keys(transcriptSanitization).length) {
    agent.transcript_sanitization = transcriptSanitization;
  }

  const commandGuard = {};
  const commandGuardEnabled = parseBoolean(env.FALCON_COMMAND_GUARD_ENABLED);
  if (commandGuardEnabled !== undefined) commandGuard.enabled = commandGuardEnabled;
  const requireConfirmation = parseBoolean(env.FALCON_COMMAND_CONFIRMATION_REQUIRED);
  if (requireConfirmation !== undefined) commandGuard.require_confirmation = requireConfirmation;
  const aiosAllowlist = parseStringArray(env.FALCON_COMMAND_ALLOWLIST_AIOX);
  const execAllowlist = parseStringArray(env.FALCON_COMMAND_ALLOWLIST_EXEC);
  if ((aiosAllowlist && aiosAllowlist.length) || (execAllowlist && execAllowlist.length)) {
    commandGuard.allowlist = {};
    if (aiosAllowlist && aiosAllowlist.length) commandGuard.allowlist.aiox = aiosAllowlist;
    if (execAllowlist && execAllowlist.length) commandGuard.allowlist.exec = execAllowlist;
  }
  if (Object.keys(commandGuard).length) {
    agent.command_guard = commandGuard;
  }

  if (Object.keys(agent).length) {
    overrides.voice.agent = agent;
  }

  return overrides;
}

async function loadConfig(options = {}) {
  const env = options.env || process.env;
  const defaultConfig = getDefaultConfig();

  const core = loadYamlIfExists(CORE_CONFIG_PATH);
  const coreVoice = core.voice && typeof core.voice === 'object' ? { voice: core.voice } : {};

  const appConfigCandidates = [
    path.join(APP_ROOT, 'config', 'voice.yaml'),
    path.join(APP_ROOT, 'config', 'voice.yml'),
    path.join(APP_ROOT, 'config', 'falcon.yaml'),
    path.join(APP_ROOT, 'config', 'falcon.yml'),
    path.join(APP_ROOT, 'config', 'config.yaml'),
    path.join(APP_ROOT, 'config', 'config.yml'),
  ];

  let appConfig = {};
  for (const candidate of appConfigCandidates) {
    const loaded = loadYamlIfExists(candidate);
    if (Object.keys(loaded).length) {
      appConfig = loaded;
      break;
    }
  }

  const shapedAppConfig = appConfig.voice && typeof appConfig.voice === 'object'
    ? appConfig
    : { voice: appConfig };

  const envOverrides = envOverridesFromProcess(env);

  let merged = deepMerge(defaultConfig, coreVoice);
  merged = deepMerge(merged, shapedAppConfig);
  merged = deepMerge(merged, envOverrides);

  merged = normalizeVoiceConfig(merged);

  if (env.GOOGLE_APPLICATION_CREDENTIALS) {
    merged.google = merged.google || {};
    merged.google.credentials_path = env.GOOGLE_APPLICATION_CREDENTIALS;
  }
  if (env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.FALCON_GOOGLE_API_KEY) {
    merged.google = merged.google || {};
    merged.google.api_key = env.GEMINI_API_KEY || env.GOOGLE_API_KEY || env.FALCON_GOOGLE_API_KEY;
  }
  if (env.NAGA_API_KEY || env.FALCON_NAGA_API_KEY) {
    merged.naga = merged.naga || {};
    merged.naga.api_key = env.NAGA_API_KEY || env.FALCON_NAGA_API_KEY;
  }

  return merged;
}

function normalizeVoiceConfig(config) {
  if (!config || typeof config !== 'object' || !config.voice || typeof config.voice !== 'object') {
    return config;
  }

  const out = { ...config, voice: { ...config.voice } };
  if (!out.voice.tts || typeof out.voice.tts !== 'object') {
    return out;
  }

  const tts = { ...out.voice.tts };
  const defaultLang = tts.language || 'pt-BR';
  const defaultName = 'pt-BR-Neural2-B';

  if (typeof tts.voice === 'string') {
    tts.voice = {
      language_code: defaultLang,
      name: tts.voice || defaultName,
      ssml_gender: 'MALE',
    };
  } else if (!tts.voice || typeof tts.voice !== 'object') {
    tts.voice = {
      language_code: defaultLang,
      name: defaultName,
      ssml_gender: 'MALE',
    };
  } else {
    tts.voice = {
      language_code: tts.voice.language_code || defaultLang,
      name: tts.voice.name || defaultName,
      ssml_gender: tts.voice.ssml_gender || 'MALE',
      ...tts.voice,
    };
  }

  out.voice.tts = tts;
  return out;
}

function validateConfig(config) {
  const errors = [];

  if (!config || typeof config !== 'object') {
    return { valid: false, errors: ['Configuration object is required'] };
  }

  if (!config.voice || typeof config.voice !== 'object') {
    return { valid: false, errors: ['Missing required `voice` configuration'] };
  }

  const { voice } = config;

  if (!voice.wake_word || typeof voice.wake_word !== 'string') {
    errors.push('`voice.wake_word` must be a non-empty string');
  }

  if (!Array.isArray(voice.wake_word_variations) || voice.wake_word_variations.length === 0) {
    errors.push('`voice.wake_word_variations` must be a non-empty array');
  }

  if (!voice.stt || typeof voice.stt !== 'object') {
    errors.push('Missing required `voice.stt` configuration');
  } else {
    if (!voice.stt.language) {
      errors.push('`voice.stt.language` is required');
    }
    if (!Number.isFinite(Number(voice.stt.sample_rate)) || Number(voice.stt.sample_rate) <= 0) {
      errors.push('`voice.stt.sample_rate` must be a positive number');
    }
  }

  if (!voice.tts || typeof voice.tts !== 'object') {
    errors.push('Missing required `voice.tts` configuration');
  } else {
    const ttsProvider = String(voice.tts.provider || '').trim().toLowerCase();
    const localTts = ['mlx_audio_kokoro', 'kokoro', 'local', 'local_tts', 'offline'].includes(ttsProvider);
    if (!localTts) {
      if (!voice.tts.voice || typeof voice.tts.voice !== 'object') {
        errors.push('`voice.tts.voice` is required');
      } else {
        if (!voice.tts.voice.language_code) {
          errors.push('`voice.tts.voice.language_code` is required');
        }
        if (!voice.tts.voice.name) {
          errors.push('`voice.tts.voice.name` is required');
        }
      }
    }

    if (!Number.isFinite(Number(voice.tts.speaking_rate))) {
      errors.push('`voice.tts.speaking_rate` must be a number');
    }

    if (!Number.isFinite(Number(voice.tts.pitch))) {
      errors.push('`voice.tts.pitch` must be a number');
    }
  }

  if (!voice.audio || typeof voice.audio !== 'object') {
    errors.push('Missing required `voice.audio` configuration');
  } else {
    if (!Number.isFinite(Number(voice.audio.sample_rate)) || Number(voice.audio.sample_rate) <= 0) {
      errors.push('`voice.audio.sample_rate` must be a positive number');
    }

    if (!Number.isFinite(Number(voice.audio.channels)) || Number(voice.audio.channels) <= 0) {
      errors.push('`voice.audio.channels` must be a positive number');
    }

    if (!Number.isFinite(Number(voice.audio.bit_depth)) || Number(voice.audio.bit_depth) <= 0) {
      errors.push('`voice.audio.bit_depth` must be a positive number');
    }

    if (voice.audio.volume !== undefined) {
      const vol = Number(voice.audio.volume);
      if (!Number.isFinite(vol) || vol < 0 || vol > 1) {
        errors.push('`voice.audio.volume` must be between 0.0 and 1.0');
      }
    }
  }

  if (voice.live && typeof voice.live === 'object' && voice.live.enabled === true) {
    if (!voice.live.model || typeof voice.live.model !== 'string') {
      errors.push('`voice.live.model` is required when `voice.live.enabled` is true');
    }
    if (voice.live.ws_endpoint !== undefined && typeof voice.live.ws_endpoint !== 'string') {
      errors.push('`voice.live.ws_endpoint` must be a string when provided');
    }
    if (voice.live.response_modalities !== undefined) {
      const modalities = voice.live.response_modalities;
      if (!Array.isArray(modalities) || modalities.length === 0) {
        errors.push('`voice.live.response_modalities` must be a non-empty array when provided');
      }
    }
  }

  const persistence = voice.agent
    && voice.agent.memory
    && voice.agent.memory.persistence
    && typeof voice.agent.memory.persistence === 'object'
    ? voice.agent.memory.persistence
    : null;

  if (persistence) {
    const rootDirRaw = persistence.root_dir;
    const storageDirRaw = persistence.storage_dir;
    const rootDir = path.resolve(String(rootDirRaw || APP_ROOT));
    const storageDir = path.resolve(String(storageDirRaw || path.join(rootDir, 'data', 'memory')));

    if (rootDirRaw !== undefined && (typeof rootDirRaw !== 'string' || !rootDirRaw.trim())) {
      errors.push('`voice.agent.memory.persistence.root_dir` must be a non-empty string when provided');
    }
    if (storageDirRaw !== undefined && (typeof storageDirRaw !== 'string' || !storageDirRaw.trim())) {
      errors.push('`voice.agent.memory.persistence.storage_dir` must be a non-empty string when provided');
    }
    if (!isWithinScope(APP_ROOT, rootDir)) {
      errors.push('`voice.agent.memory.persistence.root_dir` must stay within the Falcon app directory');
    }
    if (!isWithinScope(rootDir, storageDir)) {
      errors.push('`voice.agent.memory.persistence.storage_dir` must stay within `voice.agent.memory.persistence.root_dir`');
    }

    if (persistence.file_mode !== undefined) {
      const fileMode = Number(persistence.file_mode);
      if (!Number.isInteger(fileMode) || fileMode < 0 || fileMode > 0o777) {
        errors.push('`voice.agent.memory.persistence.file_mode` must be an integer between 0 and 0o777');
      }
    }
    if (persistence.dir_mode !== undefined) {
      const dirMode = Number(persistence.dir_mode);
      if (!Number.isInteger(dirMode) || dirMode < 0 || dirMode > 0o777) {
        errors.push('`voice.agent.memory.persistence.dir_mode` must be an integer between 0 and 0o777');
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

module.exports = {
  getDefaultConfig,
  loadConfig,
  validateConfig,
};
