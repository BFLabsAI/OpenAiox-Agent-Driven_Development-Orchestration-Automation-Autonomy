#!/usr/bin/env node

/**
 * AIOX Falcon Voice System - "JARVIS"
 *
 * Real-time voice interaction system for AIOX that allows hands-free
 * operation with natural conversation. Users can switch between CLI
 * tools (Claude Code / Codex) via voice commands.
 *
 * @module falcon-voice
 * @version 1.0.0
 */

const path = require('path');
const fs = require('fs-extra');
const { spawnSync } = require('child_process');
const yaml = require('js-yaml');
const chalk = require('chalk');
const { Command } = require('commander');
const { VoiceOrchestrator } = require('./orchestrator');
const { TerminalUI } = require('./ui/terminal');
const { createSTTProvider, createTTSProvider } = require('./providers/speech-factory');
const { loadConfig, validateConfig } = require('./config/loader');

// Load environment variables if dotenv is available in current environment.
try {
  require('dotenv').config({
    path: path.join(__dirname, '.env'),
    override: true,
  });
} catch (_error) {
  // Optional dependency in this monorepo context.
}

// Version from package.json
const packageJson = require('./package.json');

const LOG_LEVELS = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

function serializeError(error) {
  if (!error) {
    return null;
  }
  if (error instanceof Error) {
    return {
      name: error.name,
      message: error.message,
      stack: error.stack,
    };
  }
  return {
    message: String(error),
  };
}

function createStructuredLogger(options = {}) {
  const levelName = options.verbose ? 'debug' : 'info';
  const minLevel = LOG_LEVELS[levelName] || LOG_LEVELS.info;

  const write = (level, event, fields = {}) => {
    const levelValue = LOG_LEVELS[level] || LOG_LEVELS.info;
    if (levelValue < minLevel) {
      return;
    }
    const record = {
      ts: new Date().toISOString(),
      level,
      event,
      service: 'falcon-voice',
      pid: process.pid,
      ...fields,
    };
    const line = `${JSON.stringify(record)}\n`;
    if (level === 'warn' || level === 'error') {
      process.stderr.write(line);
      return;
    }
    process.stdout.write(line);
  };

  return {
    event(level, record) {
      const event = record && record.event ? record.event : 'log';
      const fields = { ...(record || {}) };
      delete fields.event;
      write(level, event, fields);
    },
    debug(event, fields) {
      write('debug', event, fields);
    },
    info(event, fields) {
      write('info', event, fields);
    },
    warn(event, fields) {
      write('warn', event, fields);
    },
    error(event, fields) {
      write('error', event, fields);
    },
  };
}

/**
 * Create CLI program for Falcon Voice
 * @returns {Command}
 */
function createProgram() {
  const program = new Command();

  program
    .name('falcon')
    .version(packageJson.version)
    .description('AIOX Voice System - JARVIS-like voice assistant')
    .option('-p, --provider <name>', 'Initial AI provider (claude|codex)', 'claude')
    .option('-u, --ui <type>', 'UI mode (terminal|electron|minimal)', 'terminal')
    .option('-l, --language <code>', 'Language code (pt-BR|en-US)', 'pt-BR')
    .option('-w, --wake-word <phrase>', 'Wake word phrase', 'olá falcon')
    .option('--live', 'Enable Gemini Live API mode (native bidirectional audio)')
    .option('-v, --verbose', 'Enable verbose logging', false)
    .option('--no-tts', 'Disable text-to-speech output')
    .option('--no-stt', 'Disable speech-to-text input')
    .option('--test-mode', 'Run in test mode (no real audio)')
    .action(async (options) => {
      await startFalcon(options);
    });

  // Status command
  program
    .command('status')
    .description('Check Falcon Voice system status')
    .action(async () => {
      await checkStatus();
    });

  // Runtime doctor command
  program
    .command('doctor')
    .description('Run Falcon web runtime preflight checks')
    .action(async () => {
      await runDoctor();
    });

  // Config command
  program
    .command('config')
    .description('Show current configuration')
    .option('-e, --edit', 'Open configuration in editor')
    .action(async (options) => {
      await showConfig(options);
    });

  // Test STT command
  program
    .command('test-stt')
    .description('Test speech-to-text functionality')
    .option('-d, --duration <seconds>', 'Recording duration', '5')
    .action(async (options) => {
      await testSTT(options);
    });

  // Test TTS command
  program
    .command('test-tts')
    .description('Test text-to-speech functionality')
    .option('-t, --text <text>', 'Text to speak', 'Olá! Eu sou o Falcon.')
    .action(async (options) => {
      await testTTS(options);
    });

  // Web app command
  program
    .command('app')
    .description('Start Falcon web app frontend (JARVIS UI + Gemini Live bridge)')
    .option('--host <host>', 'Host address', '127.0.0.1')
    .option('--port <port>', 'Port', '8789')
    .action(async (options) => {
      await startWebApp(options);
    });

  return program;
}

/**
 * Start Falcon Voice assistant
 * @param {Object} options - CLI options
 */
async function startFalcon(options) {
  const logger = createStructuredLogger(options);
  console.log(chalk.cyan.bold('\n🎙️  FALCON - AIOX Voice System\n'));
  logger.info('falcon.start.requested', {
    provider: options.provider,
    ui: options.ui,
    language: options.language,
    sttEnabled: options.stt !== false,
    ttsEnabled: options.tts !== false,
  });

  try {
    // Load configuration
    const config = await loadConfig();
    config.cli = options;
    if (options.live) {
      config.voice = config.voice || {};
      config.voice.live = {
        ...(config.voice.live || {}),
        enabled: true,
      };
    }

    const cloudGate = evaluateCloudConsentGate(config, options);
    if (!cloudGate.allowed) {
      console.error(chalk.red('❌ Cloud consent gate blocked startup.'));
      console.log(chalk.yellow('Set explicit consent to enable cloud-connected features:'));
      console.log(chalk.gray('  - Env: FALCON_CLOUD_CONSENT=true'));
      console.log(chalk.gray('  - Config: voice.cloud.consent_granted: true'));
      if (cloudGate.reasons.length) {
        console.log(chalk.gray(`  - Blocked features: ${cloudGate.reasons.join(', ')}`));
      }
      process.exit(1);
    }
    config.runtime = {
      ...(config.runtime || {}),
      logger,
    };

    // Validate configuration
    const validation = validateConfig(config);
    if (!validation.valid) {
      logger.error('falcon.config.invalid', { errors: validation.errors });
      console.error(chalk.red('Configuration errors:'));
      validation.errors.forEach(err => console.error(chalk.red(`  - ${err}`)));
      process.exit(1);
    }

    // Check credentials
    if (!await checkCredentials(config)) {
      logger.error('falcon.credentials.missing');
      const usingLive = Boolean(config.voice && config.voice.live && config.voice.live.enabled);
      if (usingLive) {
        console.error(chalk.red('❌ Gemini Live API key not found.'));
        console.log(chalk.yellow('Set one of: GEMINI_API_KEY, GOOGLE_API_KEY, or FALCON_GOOGLE_API_KEY'));
      } else {
        console.error(chalk.red('❌ Google Cloud credentials not found.'));
        console.log(chalk.yellow('Please set up credentials:'));
        console.log(chalk.gray('  1. Create a Google Cloud service account'));
        console.log(chalk.gray('  2. Download the JSON key file'));
        console.log(chalk.gray('  3. Set GOOGLE_APPLICATION_CREDENTIALS environment variable'));
        console.log(chalk.gray('     or place the file in credentials/google-cloud-key.json'));
      }
      process.exit(1);
    }

    console.log(chalk.green('✓ Configuration loaded'));
    console.log(chalk.gray(`  Provider: ${options.provider}`));
    console.log(chalk.gray(`  Language: ${config.voice.stt.language}`));
    if (config.voice && config.voice.live && config.voice.live.enabled) {
      console.log(chalk.gray(`  Live model: ${config.voice.live.model}`));
    }
    console.log(chalk.gray(`  Wake word: "${config.voice.wake_word}"`));
    console.log();
    logger.info('falcon.start.config_loaded', {
      provider: options.provider,
      language: config.voice && config.voice.stt ? config.voice.stt.language : undefined,
      wakeWord: config.voice ? config.voice.wake_word : undefined,
    });

    // Initialize UI
    let ui;
    if (options.ui === 'terminal') {
      ui = new TerminalUI(config);
    } else {
      // Minimal UI - just console output
      ui = null;
    }

    // Initialize orchestrator
    const orchestrator = new VoiceOrchestrator(config, ui);

    let shutdownInProgress = false;
    const shutdown = async (reason, exitCode = 0, fatalError = null) => {
      if (shutdownInProgress) {
        return;
      }
      shutdownInProgress = true;
      logger.info('falcon.shutdown.begin', {
        reason,
        exitCode,
      });
      console.log(chalk.yellow('\n\nShutting down Falcon...'));

      try {
        await orchestrator.stop();
      } catch (error) {
        logger.error('falcon.shutdown.orchestrator_stop_failed', {
          reason,
          error: serializeError(error),
        });
      }

      if (ui) {
        try {
          ui.destroy();
        } catch (error) {
          logger.warn('falcon.shutdown.ui_destroy_failed', {
            error: serializeError(error),
          });
        }
      }

      if (fatalError && options.verbose) {
        console.error(fatalError.stack || String(fatalError));
      }
      console.log(chalk.green('Goodbye!'));
      logger.info('falcon.shutdown.complete', {
        reason,
        exitCode,
        fatal: Boolean(fatalError),
      });
      process.exit(exitCode);
    };

    process.on('SIGINT', () => {
      shutdown('SIGINT', 0).catch(() => process.exit(1));
    });
    process.on('SIGTERM', () => {
      shutdown('SIGTERM', 0).catch(() => process.exit(1));
    });
    process.on('uncaughtException', (error) => {
      logger.error('falcon.process.uncaught_exception', {
        error: serializeError(error),
      });
      shutdown('uncaughtException', 1, error).catch(() => process.exit(1));
    });
    process.on('unhandledRejection', (reason) => {
      const error = reason instanceof Error ? reason : new Error(String(reason));
      logger.error('falcon.process.unhandled_rejection', {
        error: serializeError(error),
      });
      shutdown('unhandledRejection', 1, error).catch(() => process.exit(1));
    });

    // Start the voice system
    await orchestrator.start();
    logger.info('falcon.start.completed');

  } catch (error) {
    logger.error('falcon.start.failed', {
      error: serializeError(error),
    });
    console.error(chalk.red('Failed to start Falcon:'), error.message);
    if (options.verbose) {
      console.error(error.stack);
    }
    process.exit(1);
  }
}

/**
 * Check if Google Cloud credentials are available
 * @param {Object} config - Configuration object
 * @returns {Promise<boolean>}
 */
async function checkCredentials(config) {
  const voice = (config && config.voice) || {};
  const sttProvider = String((voice.stt && voice.stt.provider) || '').trim().toLowerCase();
  const ttsProvider = String((voice.tts && voice.tts.provider) || '').trim().toLowerCase();
  const usesNaga = [sttProvider, ttsProvider].some((entry) => ['naga', 'naga_cloud', 'naga_gateway'].includes(entry));

  if (usesNaga) {
    const key = (
      process.env.NAGA_API_KEY
      || process.env.FALCON_NAGA_API_KEY
      || process.env.OPENAI_API_KEY
      || (config.naga && config.naga.api_key)
    );
    return Boolean(key && String(key).trim());
  }

  const usingLive = Boolean(config && config.voice && config.voice.live && config.voice.live.enabled);
  if (usingLive) {
    const key = (
      process.env.GEMINI_API_KEY
      || process.env.GOOGLE_API_KEY
      || process.env.FALCON_GOOGLE_API_KEY
      || (config.google && config.google.api_key)
      || (config.voice && config.voice.live && config.voice.live.api_key)
    );
    return Boolean(key && String(key).trim());
  }

  const sttCloud = isCloudProvider(voice.stt && voice.stt.provider);
  const ttsCloud = isCloudProvider(voice.tts && voice.tts.provider);
  if (!sttCloud && !ttsCloud) {
    return true;
  }

  // Check environment variable first
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
    const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
    if (await fs.pathExists(credPath)) {
      return true;
    }
  }

  // Check local credentials directory
  const localCredPath = path.join(__dirname, 'credentials', 'google-cloud-key.json');
  if (await fs.pathExists(localCredPath)) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = localCredPath;
    return true;
  }

  // Check AIOX core credentials
  const aioxCredPath = path.join(__dirname, '..', '..', '.aiox-core', 'credentials', 'google-cloud-key.json');
  if (await fs.pathExists(aioxCredPath)) {
    process.env.GOOGLE_APPLICATION_CREDENTIALS = aioxCredPath;
    return true;
  }

  return false;
}

/**
 * Check system status
 */
async function checkStatus() {
  console.log(chalk.cyan.bold('\n🔍 Falcon Voice System Status\n'));

  let config = {};
  let configLoadError = null;
  try {
    config = await loadConfig();
  } catch (error) {
    configLoadError = error;
  }
  const voice = (config && config.voice) || {};
  const usingLive = Boolean(voice && voice.live && voice.live.enabled);
  const sttProvider = String((voice.stt && voice.stt.provider) || '').toLowerCase();
  const ttsProvider = String((voice.tts && voice.tts.provider) || '').toLowerCase();
  const usingNaga = [sttProvider, ttsProvider].some((entry) => ['naga', 'naga_cloud', 'naga_gateway'].includes(entry));
  const cloud = (voice && voice.cloud) || {};
  const consentRequired = cloud.consent_required !== false;
  const consentGranted = cloud.consent_granted === true;
  const cloudGate = evaluateCloudConsentGate(config, {
    stt: true,
    tts: true,
    provider: null,
  });
  const issues = [];

  if (configLoadError) {
    issues.push('config_load_failed');
  }

  // Check Node.js version
  const nodeVersion = process.version;
  console.log(chalk.white('Node.js:'), chalk.green(nodeVersion));

  // Check credentials
  const hasCredentials = await checkCredentials(config);
  const authLabel = usingLive ? 'Gemini API Key' : (usingNaga ? 'Naga API Key' : 'Credentials');
  console.log(chalk.white(`${authLabel}:`), hasCredentials ? chalk.green('✓ Configured') : chalk.red('✗ Not found'));
  if (!hasCredentials) {
    issues.push('credentials_missing');
  }

  if (usingLive) {
    console.log(chalk.white('Live API:'), chalk.green('Enabled'));
    console.log(chalk.gray('  - Model:'), chalk.white((voice.live && voice.live.model) || 'unknown'));
  }

  // Check cloud consent gate
  const consentStatus = !consentRequired || consentGranted ? chalk.green('✓ Open') : chalk.red('✗ Blocked');
  console.log(chalk.white('Cloud Consent Gate:'), consentStatus);
  console.log(chalk.gray('  - Required:'), consentRequired ? chalk.yellow('yes') : chalk.green('no'));
  console.log(chalk.gray('  - Granted:'), consentGranted ? chalk.green('yes') : chalk.red('no'));
  if (cloudGate.reasons.length > 0) {
    console.log(chalk.gray(`  - Blocked features: ${cloudGate.reasons.join(', ')}`));
    issues.push('cloud_consent_blocked');
  }

  // Check microphone
  console.log(chalk.white('Microphone:'), chalk.yellow('(requires audio test)'));

  // Check speakers
  console.log(chalk.white('Speakers:'), chalk.yellow('(requires audio test)'));

  // Check AI providers
  console.log(chalk.white('AI Providers:'));
  console.log(chalk.gray('  - Claude Code:'), chalk.green('Available'));
  console.log(chalk.gray('  - Codex:'), chalk.green('Available'));

  if (configLoadError) {
    console.log(chalk.white('Configuration:'), chalk.red(`✗ Failed to load (${configLoadError.message})`));
  }

  console.log(chalk.white('Status:'), issues.length ? chalk.red('DEGRADED') : chalk.green('OK'));
  console.log();

  process.exitCode = issues.length ? 1 : 0;
  return {
    ok: issues.length === 0,
    issues,
    cloudGate,
    hasCredentials,
  };
}

async function runDoctor(_options = {}, deps = {}) {
  console.log(chalk.cyan.bold('\n🩺 Falcon Web Runtime Doctor\n'));

  const readConfig = deps.loadConfig || loadConfig;
  const resolveModule = deps.resolveModule || ((moduleName) => require.resolve(moduleName));
  const whichCommand = deps.whichCommand || ((command) => {
    const target = String(command || '').trim();
    if (!target) return false;
    if (path.isAbsolute(target)) {
      return fs.existsSync(target);
    }
    const probe = spawnSync('which', [command], { stdio: 'ignore' });
    if (probe.status === 0) return true;
    const home = process.env.HOME || '';
    const fallbacks = [
      path.join(home, 'Library', 'Python', '3.9', 'bin', target),
      path.join(home, '.local', 'bin', target),
    ];
    return fallbacks.some((candidate) => fs.existsSync(candidate));
  });
  const env = deps.env || process.env;
  const issues = [];

  let config = {};
  let configError = null;
  try {
    config = await readConfig();
  } catch (error) {
    configError = error;
    issues.push('config_load_failed');
    console.log(chalk.red(`✗ Configuration failed to load: ${error.message}`));
    console.log(chalk.gray('  Fix: Repair YAML in BF-OS/.aiox-core/core-config.yaml or BF-OS/apps/falcon-voice/config/*.yml'));
  }

  const voice = (config && config.voice) || {};
  const localMode = !(voice && voice.live && voice.live.enabled);
  const liveModel = voice && voice.live && typeof voice.live.model === 'string'
    ? voice.live.model.trim()
    : '';

  if (localMode) {
    const sttProvider = String((voice.stt && voice.stt.provider) || 'unknown').toLowerCase();
    const ttsProvider = String((voice.tts && voice.tts.provider) || 'unknown').toLowerCase();
    const usesNaga = ['naga', 'naga_cloud', 'naga_gateway'].includes(sttProvider)
      || ['naga', 'naga_cloud', 'naga_gateway'].includes(ttsProvider);

    if (usesNaga) {
      console.log(chalk.white('Mode:'), chalk.green('CLOUD_NAGA'));
      console.log(chalk.white('STT provider:'), chalk.green(sttProvider));
      console.log(chalk.white('TTS provider:'), chalk.green(ttsProvider));

      const nagaKey = (
        env.NAGA_API_KEY
        || env.FALCON_NAGA_API_KEY
        || env.OPENAI_API_KEY
        || (config.naga && config.naga.api_key)
      );
      if (nagaKey && String(nagaKey).trim()) {
        console.log(chalk.white('Naga API key:'), chalk.green('✓ Present'));
      } else {
        issues.push('naga_api_key_missing');
        console.log(chalk.white('Naga API key:'), chalk.red('✗ Missing'));
        console.log(chalk.gray('  Fix: export NAGA_API_KEY=...'));
      }

      const nagaBase = String(
        (voice.stt && voice.stt.api_base_url)
        || (voice.tts && voice.tts.api_base_url)
        || env.NAGA_API_BASE_URL
        || 'https://api.naga.ac/v1'
      ).trim();
      console.log(chalk.white('Naga API base:'), chalk.green(nagaBase));
    } else {
      console.log(chalk.white('Mode:'), chalk.green('LOCAL_OFFLINE'));
      console.log(chalk.white('STT provider:'), chalk.green(sttProvider));
      console.log(chalk.white('TTS provider:'), chalk.green(ttsProvider));

      const sttCommand = String((voice.stt && voice.stt.command) || env.FALCON_STT_COMMAND || '').trim();
      const ttsCommand = String((voice.tts && voice.tts.command) || env.FALCON_TTS_COMMAND || '').trim();
      if (sttCommand && whichCommand(sttCommand)) {
        console.log(chalk.white('STT command:'), chalk.green(`✓ ${sttCommand}`));
      } else {
        issues.push('stt_command_missing');
        console.log(chalk.white('STT command:'), chalk.red(`✗ Missing (${sttCommand || 'not configured'})`));
        console.log(chalk.gray('  Fix: pip install insanely-fast-whisper'));
      }
      if (ttsCommand && whichCommand(ttsCommand)) {
        console.log(chalk.white('TTS command:'), chalk.green(`✓ ${ttsCommand}`));
      } else {
        issues.push('tts_command_missing');
        console.log(chalk.white('TTS command:'), chalk.red(`✗ Missing (${ttsCommand || 'not configured'})`));
        console.log(chalk.gray('  Fix: pip install mlx-audio'));
      }
    }
  } else {
    if (liveModel) {
      console.log(chalk.white('Live model configured:'), chalk.green(`✓ ${liveModel}`));
    } else {
      issues.push('live_model_missing');
      console.log(chalk.white('Live model configured:'), chalk.red('✗ Missing'));
      console.log(chalk.gray('  Fix: set FALCON_LIVE_MODEL or voice.live.model in BF-OS/.aiox-core/core-config.yaml'));
    }

    const apiKey = (
      env.GEMINI_API_KEY
      || env.GOOGLE_API_KEY
      || env.FALCON_GOOGLE_API_KEY
      || (config.google && config.google.api_key)
      || (voice.live && voice.live.api_key)
    );
    if (apiKey && String(apiKey).trim()) {
      console.log(chalk.white('Gemini API key:'), chalk.green('✓ Present'));
    } else {
      issues.push('api_key_missing');
      console.log(chalk.white('Gemini API key:'), chalk.red('✗ Missing'));
      console.log(chalk.gray('  Fix: export GEMINI_API_KEY=... (or GOOGLE_API_KEY / FALCON_GOOGLE_API_KEY)'));
    }
  }

  console.log(chalk.white('Required modules:'));
  const moduleChecks = ['ws', 'dotenv', 'mic', 'speaker'];
  for (const moduleName of moduleChecks) {
    try {
      const resolvedPath = resolveModule(moduleName);
      console.log(chalk.gray(`  - ${moduleName}:`), chalk.green(`✓ ${resolvedPath}`));
    } catch (_error) {
      issues.push(`module_missing:${moduleName}`);
      console.log(chalk.gray(`  - ${moduleName}:`), chalk.red('✗ Not resolvable'));
      console.log(chalk.gray(`    Fix: npm install ${moduleName}`));
    }
  }

  if (configError) {
    console.log(chalk.white('Configuration:'), chalk.red('✗ Invalid'));
  }

  console.log(chalk.white('Status:'), issues.length ? chalk.red('ISSUES_FOUND') : chalk.green('OK'));
  console.log();
  process.exitCode = issues.length ? 1 : 0;

  return {
    ok: issues.length === 0,
    issues,
    liveModel,
    localMode,
    configLoaded: !configError,
  };
}

/**
 * Show current configuration
 * @param {Object} options - CLI options
 */
async function showConfig(options) {
  console.log(chalk.cyan.bold('\n⚙️  Falcon Configuration\n'));

  const config = await loadConfig();
  console.log(yaml.dump(config.voice, { indent: 2, lineWidth: 80 }));
}

/**
 * Test speech-to-text
 * @param {Object} options - CLI options
 */
async function testSTT(options) {
  console.log(chalk.cyan.bold('\n🎤 Testing Speech-to-Text\n'));

  const config = await loadConfig();
  const cloudGate = evaluateCloudConsentGate(config, { stt: true, tts: false, provider: null });
  if (!cloudGate.allowed) {
    console.error(chalk.red('❌ Cloud consent required for STT test.'));
    return;
  }

  if (!await checkCredentials(config)) {
    console.error(chalk.red('❌ Credentials not found'));
    return;
  }

  const { AudioCapture } = require('./audio/capture');

  const stt = createSTTProvider(config.voice.stt, { env: process.env });
  const capture = new AudioCapture(config.voice.audio);

  console.log(chalk.yellow(`Recording for ${options.duration} seconds...`));
  console.log(chalk.gray('Speak into your microphone...\n'));

  try {
    await stt.initialize();
    await capture.start();

    // Create streaming recognition
    const stream = await stt.createStreamingRecognition();

    // Pipe audio to STT
    capture.pipe(stream);

    // Handle results
    stream.on('data', (data) => {
      if (data.results[0] && data.results[0].alternatives[0]) {
        const transcript = data.results[0].alternatives[0].transcript;
        const isFinal = data.results[0].isFinal;
        if (isFinal) {
          console.log(chalk.green(`✓ "${transcript}"`));
        } else {
          process.stdout.write(chalk.gray(`\rListening: "${transcript}"`));
        }
      }
    });

    // Stop after duration
    setTimeout(async () => {
      console.log(chalk.yellow('\n\nStopping...'));
      capture.stop();
      stream.destroy();
      await stt.close();
      console.log(chalk.green('Test complete.'));
    }, parseInt(options.duration) * 1000);

  } catch (error) {
    console.error(chalk.red('Test failed:'), error.message);
  }
}

/**
 * Test text-to-speech
 * @param {Object} options - CLI options
 */
async function testTTS(options) {
  console.log(chalk.cyan.bold('\n🔊 Testing Text-to-Speech\n'));

  const config = await loadConfig();
  const cloudGate = evaluateCloudConsentGate(config, { stt: false, tts: true, provider: null });
  if (!cloudGate.allowed) {
    console.error(chalk.red('❌ Cloud consent required for TTS test.'));
    return;
  }

  if (!await checkCredentials(config)) {
    console.error(chalk.red('❌ Credentials not found'));
    return;
  }

  const { AudioPlayback } = require('./audio/playback');

  const tts = createTTSProvider(config.voice.tts, { env: process.env });
  const playback = new AudioPlayback(config.voice.audio);

  console.log(chalk.yellow(`Speaking: "${options.text}"\n`));

  try {
    await tts.initialize();

    const audioContent = await tts.synthesize(options.text);
    await playback.play(audioContent);

    console.log(chalk.green('\n✓ Test complete.'));
  } catch (error) {
    console.error(chalk.red('Test failed:'), error.message);
  }
}

async function startWebApp(options = {}) {
  const { startServer } = require('./web/server');
  const host = options.host || '127.0.0.1';
  const port = Number(options.port || 8789);
  await startServer({ host, port });
}

function evaluateCloudConsentGate(config, options = {}) {
  const voice = (config && config.voice) || {};
  const cloud = (voice && voice.cloud) || {};
  const consentRequired = cloud.consent_required !== false;
  const consentGranted = cloud.consent_granted === true;

  if (!consentRequired || consentGranted) {
    return { allowed: true, reasons: [] };
  }

  const reasons = [];
  const liveEnabled = Boolean(voice.live && voice.live.enabled === true);
  const sttEnabled = options.stt !== false;
  const ttsEnabled = options.tts !== false;

  if (sttEnabled && isCloudProvider(voice.stt && voice.stt.provider)) {
    reasons.push('stt');
  }
  if (ttsEnabled && isCloudProvider(voice.tts && voice.tts.provider)) {
    reasons.push('tts');
  }
  if (isCloudProvider(options.provider)) {
    reasons.push(`provider:${String(options.provider).toLowerCase()}`);
  }
  if (liveEnabled) {
    reasons.push('live');
  }

  return {
    allowed: reasons.length === 0,
    reasons,
  };
}

function isCloudProvider(providerName) {
  const provider = String(providerName || '').trim().toLowerCase();
  if (!provider) {
    return false;
  }

  if ([
    'none',
    'local',
    'offline',
    'mock',
    'local_whisper',
    'mlx_whisper',
    'insanely_fast_whisper',
    'mlx_audio_kokoro',
    'kokoro',
  ].includes(provider)) {
    return false;
  }

  return true;
}

// Run CLI if executed directly
if (require.main === module) {
  const program = createProgram();
  program.parse(process.argv);
}

module.exports = {
  createProgram,
  startFalcon,
  startWebApp,
  checkStatus,
  runDoctor,
  checkCredentials,
  evaluateCloudConsentGate,
};
