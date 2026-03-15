'use strict';

describe('CLI entrypoints', () => {
  let originalExitCode;

  beforeEach(() => {
    originalExitCode = process.exitCode;
    process.exitCode = 0;
  });

  afterEach(() => {
    process.exitCode = originalExitCode;
    jest.resetModules();
    jest.restoreAllMocks();
  });

  test('createProgram registers expected commands and provider default', () => {
    const { createProgram } = require('../index');
    const program = createProgram();

    const commandNames = program.commands.map((cmd) => cmd.name());
    expect(commandNames).toEqual(expect.arrayContaining(['status', 'doctor', 'config', 'test-stt', 'test-tts', 'app']));

    const providerOption = program.options.find((opt) => opt.long === '--provider');
    expect(providerOption).toBeTruthy();
    expect(providerOption.defaultValue).toBe('claude');
  });

  test('bin/falcon.js delegates to createProgram().parse(process.argv)', () => {
    const parse = jest.fn();
    const createProgram = jest.fn(() => ({ parse }));

    jest.isolateModules(() => {
      jest.doMock('../index', () => ({ createProgram }));
      require('../bin/falcon.js');
    });

    expect(createProgram).toHaveBeenCalledTimes(1);
    expect(parse).toHaveBeenCalledWith(process.argv);
  });

  test('status reports consent gate block and exits non-zero when unhealthy', async () => {
    const loadConfig = jest.fn().mockResolvedValue({
      voice: {
        cloud: { consent_required: true, consent_granted: false },
        stt: { provider: 'google_cloud' },
        tts: { provider: 'google_cloud' },
      },
    });
    const pathExists = jest.fn().mockResolvedValue(false);
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

    let checkStatus;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({
        loadConfig,
        validateConfig: jest.fn(),
      }));
      jest.doMock('fs-extra', () => ({ pathExists }));
      ({ checkStatus } = require('../index'));
    });

    await checkStatus();

    expect(process.exitCode).toBe(1);
    expect(loadConfig).toHaveBeenCalledTimes(1);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Cloud Consent Gate:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Blocked features: stt, tts')))).toBe(true);
  });

  test('status exits zero when credentials and consent gate are healthy', async () => {
    const loadConfig = jest.fn().mockResolvedValue({
      voice: {
        cloud: { consent_required: true, consent_granted: true },
        stt: { provider: 'google_cloud' },
        tts: { provider: 'google_cloud' },
      },
    });
    const pathExists = jest.fn().mockResolvedValue(true);
    jest.spyOn(console, 'log').mockImplementation(() => {});

    let checkStatus;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({
        loadConfig,
        validateConfig: jest.fn(),
      }));
      jest.doMock('fs-extra', () => ({ pathExists }));
      ({ checkStatus } = require('../index'));
    });

    await checkStatus();

    expect(process.exitCode).toBe(0);
  });

  test('status accepts API key auth in live mode without service account credentials', async () => {
    const loadConfig = jest.fn().mockResolvedValue({
      voice: {
        cloud: { consent_required: true, consent_granted: true },
        live: { enabled: true, model: 'gemini-2.5-flash-native-audio-preview-12-2025' },
        stt: { provider: 'google_cloud' },
        tts: { provider: 'google_cloud' },
      },
      google: { api_key: 'abc123' },
    });
    const pathExists = jest.fn().mockResolvedValue(false);
    jest.spyOn(console, 'log').mockImplementation(() => {});

    let checkStatus;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({
        loadConfig,
        validateConfig: jest.fn(),
      }));
      jest.doMock('fs-extra', () => ({ pathExists }));
      ({ checkStatus } = require('../index'));
    });

    await checkStatus();

    expect(process.exitCode).toBe(0);
  });

  test('status marks degraded when live mode is enabled but api key is missing', async () => {
    const originalGeminiApiKey = process.env.GEMINI_API_KEY;
    const originalGoogleApiKey = process.env.GOOGLE_API_KEY;
    const originalFalconGoogleApiKey = process.env.FALCON_GOOGLE_API_KEY;
    delete process.env.GEMINI_API_KEY;
    delete process.env.GOOGLE_API_KEY;
    delete process.env.FALCON_GOOGLE_API_KEY;

    try {
      const loadConfig = jest.fn().mockResolvedValue({
        voice: {
          cloud: { consent_required: true, consent_granted: true },
          live: { enabled: true, model: 'gemini-2.5-flash-native-audio-preview-12-2025' },
        },
      });
      const pathExists = jest.fn().mockResolvedValue(false);
      const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});

      let checkStatus;
      jest.isolateModules(() => {
        jest.doMock('dotenv', () => ({ config: jest.fn() }));
        jest.doMock('../config/loader', () => ({
          loadConfig,
          validateConfig: jest.fn(),
        }));
        jest.doMock('fs-extra', () => ({ pathExists }));
        ({ checkStatus } = require('../index'));
      });

      const result = await checkStatus();

      expect(process.exitCode).toBe(1);
      expect(result.ok).toBe(false);
      expect(result.issues).toContain('credentials_missing');
      expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Gemini API Key:')))).toBe(true);
    } finally {
      if (originalGeminiApiKey === undefined) delete process.env.GEMINI_API_KEY;
      else process.env.GEMINI_API_KEY = originalGeminiApiKey;
      if (originalGoogleApiKey === undefined) delete process.env.GOOGLE_API_KEY;
      else process.env.GOOGLE_API_KEY = originalGoogleApiKey;
      if (originalFalconGoogleApiKey === undefined) delete process.env.FALCON_GOOGLE_API_KEY;
      else process.env.FALCON_GOOGLE_API_KEY = originalFalconGoogleApiKey;
    }
  });

  test('doctor exits zero when live model/api key/modules are available', async () => {
    const loadConfig = jest.fn().mockResolvedValue({
      voice: {
        live: { enabled: true, model: 'gemini-2.5-flash-native-audio-preview-12-2025' },
      },
      google: { api_key: 'abc123' },
    });
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const resolveModule = jest.fn((name) => `/tmp/node_modules/${name}/index.js`);

    let runDoctor;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({
        loadConfig,
        validateConfig: jest.fn(),
      }));
      ({ runDoctor } = require('../index'));
    });

    await runDoctor({}, { resolveModule });

    expect(process.exitCode).toBe(0);
    expect(resolveModule).toHaveBeenCalledWith('ws');
    expect(resolveModule).toHaveBeenCalledWith('dotenv');
    expect(resolveModule).toHaveBeenCalledWith('mic');
    expect(resolveModule).toHaveBeenCalledWith('speaker');
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Live model configured:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Gemini API key:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Status:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('OK')))).toBe(true);
  });

  test('doctor exits non-zero with actionable fixes when preflight checks fail', async () => {
    const loadConfig = jest.fn().mockResolvedValue({
      voice: {
        live: { enabled: true },
      },
    });
    const logSpy = jest.spyOn(console, 'log').mockImplementation(() => {});
    const resolveModule = jest.fn((name) => {
      if (name === 'mic' || name === 'speaker') {
        throw new Error(`Cannot find module '${name}'`);
      }
      return `/tmp/node_modules/${name}/index.js`;
    });

    let runDoctor;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({
        loadConfig,
        validateConfig: jest.fn(),
      }));
      ({ runDoctor } = require('../index'));
    });

    await runDoctor({}, { resolveModule, env: {} });

    expect(process.exitCode).toBe(1);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Live model configured:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Gemini API key:')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Fix: set FALCON_LIVE_MODEL')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('Fix: export GEMINI_API_KEY')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('npm install mic')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('npm install speaker')))).toBe(true);
    expect(logSpy.mock.calls.some((call) => call.some((value) => String(value).includes('ISSUES_FOUND')))).toBe(true);
  });
});
