'use strict';

const fs = require('fs');
const path = require('path');

const { getDefaultConfig, loadConfig, validateConfig } = require('../config/loader');

describe('config loader', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('merges defaults, core/app yaml, and env overrides in precedence order', async () => {
    const coreConfigPathSuffix = path.normalize(path.join('.aiox-core', 'core-config.yaml'));
    const appVoicePathSuffix = path.normalize(path.join('apps', 'falcon-voice', 'config', 'voice.yaml'));

    jest.spyOn(fs, 'existsSync').mockImplementation((filePath) => {
      const normalized = path.normalize(filePath);
      return normalized.endsWith(coreConfigPathSuffix) || normalized.endsWith(appVoicePathSuffix);
    });

    jest.spyOn(fs, 'readFileSync').mockImplementation((filePath) => {
      const normalized = path.normalize(filePath);
      if (normalized.endsWith(coreConfigPathSuffix)) {
        return [
          'voice:',
          '  wake_word: "core falcon"',
          '  stt:',
          '    language: "en-US"',
        ].join('\n');
      }

      if (normalized.endsWith(appVoicePathSuffix)) {
        return [
          'voice:',
          '  tts:',
          '    speaking_rate: 1.35',
          '  audio:',
          '    volume: 0.4',
        ].join('\n');
      }

      return '';
    });

    const cfg = await loadConfig({
      env: {
        FALCON_WAKE_WORD: 'env falcon',
        FALCON_WAKE_WORD_VARIATIONS: 'env falcon,hey env',
        FALCON_STT_SAMPLE_RATE: '22050',
        GOOGLE_APPLICATION_CREDENTIALS: '/tmp/creds.json',
      },
    });

    expect(cfg.voice.wake_word).toBe('env falcon');
    expect(cfg.voice.wake_word_variations).toEqual(['env falcon', 'hey env']);
    expect(cfg.voice.stt.language).toBe('en-US');
    expect(cfg.voice.stt.sample_rate).toBe(22050);
    expect(cfg.voice.tts.speaking_rate).toBe(1.35);
    expect(cfg.voice.audio.volume).toBe(0.4);
    expect(cfg.google.credentials_path).toBe('/tmp/creds.json');
  });

  test('throws a typed parse error when yaml is invalid', async () => {
    const coreConfigPathSuffix = path.normalize(path.join('.aiox-core', 'core-config.yaml'));

    jest.spyOn(fs, 'existsSync').mockImplementation((filePath) => path.normalize(filePath).endsWith(coreConfigPathSuffix));
    jest.spyOn(fs, 'readFileSync').mockReturnValue('voice:\n  wake_word: [unclosed');

    await expect(loadConfig({ env: {} })).rejects.toMatchObject({
      code: 'FALCON_CONFIG_PARSE_ERROR',
    });
  });

  test('default config validates successfully', () => {
    const result = validateConfig(getDefaultConfig());

    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  test('validator reports structural and numeric issues', () => {
    const invalid = {
      voice: {
        wake_word: '',
        wake_word_variations: [],
        stt: { language: '', sample_rate: -1 },
        tts: {
          voice: { language_code: '', name: '' },
          speaking_rate: 'bad',
          pitch: 'bad',
        },
        audio: { sample_rate: 0, channels: 0, bit_depth: 0, volume: 2 },
      },
    };

    const result = validateConfig(invalid);

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(expect.arrayContaining([
      '`voice.wake_word` must be a non-empty string',
      '`voice.wake_word_variations` must be a non-empty array',
      '`voice.stt.language` is required',
      '`voice.stt.sample_rate` must be a positive number',
      '`voice.tts.voice.language_code` is required',
      '`voice.tts.voice.name` is required',
      '`voice.tts.speaking_rate` must be a number',
      '`voice.tts.pitch` must be a number',
      '`voice.audio.sample_rate` must be a positive number',
      '`voice.audio.channels` must be a positive number',
      '`voice.audio.bit_depth` must be a positive number',
      '`voice.audio.volume` must be between 0.0 and 1.0',
    ]));
  });

  test('validator rejects persistence path escapes and invalid mode ranges', () => {
    const invalid = getDefaultConfig();
    invalid.voice.agent.memory.persistence.root_dir = '/tmp';
    invalid.voice.agent.memory.persistence.storage_dir = '/var/tmp/memory';
    invalid.voice.agent.memory.persistence.file_mode = 0o1000;
    invalid.voice.agent.memory.persistence.dir_mode = -1;

    const result = validateConfig(invalid);

    expect(result.valid).toBe(false);
    expect(result.errors).toEqual(expect.arrayContaining([
      '`voice.agent.memory.persistence.root_dir` must stay within the Falcon app directory',
      '`voice.agent.memory.persistence.storage_dir` must stay within `voice.agent.memory.persistence.root_dir`',
      '`voice.agent.memory.persistence.file_mode` must be an integer between 0 and 0o777',
      '`voice.agent.memory.persistence.dir_mode` must be an integer between 0 and 0o777',
    ]));
  });

  test('env memory modes outside 0..0o777 are ignored', async () => {
    const cfg = await loadConfig({
      env: {
        FALCON_MEMORY_FILE_MODE: '1000',
        FALCON_MEMORY_DIR_MODE: '-1',
      },
    });

    expect(cfg.voice.agent.memory.persistence.file_mode).toBe(0o600);
    expect(cfg.voice.agent.memory.persistence.dir_mode).toBe(0o700);
  });

  test('applies live env overrides and exposes google api key for live mode', async () => {
    const cfg = await loadConfig({
      env: {
        FALCON_LIVE_ENABLED: 'true',
        FALCON_LIVE_MODEL: 'gemini-2.5-flash-native-audio-preview-12-2025',
        GOOGLE_API_KEY: 'abc123',
      },
    });

    expect(cfg.voice.live.enabled).toBe(true);
    expect(cfg.voice.live.model).toBe('gemini-2.5-flash-native-audio-preview-12-2025');
    expect(cfg.google.api_key).toBe('abc123');
  });

  test('keeps live defaults and accepts FALCON_GOOGLE_API_KEY fallback', async () => {
    const cfg = await loadConfig({
      env: {
        FALCON_LIVE_ENABLED: 'true',
        FALCON_GOOGLE_API_KEY: 'from-falcon-env',
      },
    });

    expect(cfg.voice.live.enabled).toBe(true);
    expect(cfg.voice.live.model).toBe('gemini-2.5-flash-native-audio-preview-12-2025');
    expect(cfg.voice.live.ws_endpoint).toContain('generativelanguage.googleapis.com');
    expect(cfg.voice.live.response_modalities).toEqual(['AUDIO']);
    expect(cfg.google.api_key).toBe('from-falcon-env');
  });

  test('validator requires live model when live mode is enabled', () => {
    const cfg = getDefaultConfig();
    cfg.voice.live.enabled = true;
    cfg.voice.live.model = '';

    const result = validateConfig(cfg);
    expect(result.valid).toBe(false);
    expect(result.errors).toContain('`voice.live.model` is required when `voice.live.enabled` is true');
  });
});
