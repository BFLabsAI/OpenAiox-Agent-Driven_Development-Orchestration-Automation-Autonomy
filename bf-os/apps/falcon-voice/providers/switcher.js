/**
 * CLI provider switcher for Falcon Voice.
 *
 * Keeps provider state, detects switch commands from transcripts,
 * checks local command availability, and persists preference.
 */

const { EventEmitter } = require('events');
const fs = require('fs');
const path = require('path');
const { spawnSync } = require('child_process');

let yaml = null;
try {
  yaml = require('js-yaml');
} catch (_) {
  yaml = null;
}

const CLI_PROVIDERS = {
  claude: {
    command: 'claude',
    displayName: 'Claude Code',
    activationPhrases: [
      'switch to claude',
      'use claude',
      'claude mode',
      'muda para claude',
      'usar claude'
    ],
    config: { model: 'claude-sonnet-4' }
  },
  codex: {
    command: 'codex',
    displayName: 'Codex',
    activationPhrases: [
      'switch to codex',
      'use codex',
      'codex mode',
      'muda para codex',
      'usar codex'
    ],
    config: { model: 'codex' }
  }
};

const WAKE_WORDS = ['olá falcon', 'ola falcon', 'oi falcon', 'hey falcon', 'falcon'];

function trimWakeWord(input) {
  const text = String(input || '').trim().toLowerCase();
  for (const wakeWord of WAKE_WORDS) {
    if (text.startsWith(wakeWord)) {
      return text.slice(wakeWord.length).trim();
    }
  }
  return text;
}

function defaultCoreConfigPath() {
  return path.join(__dirname, '..', '..', '..', '.aiox-core', 'core-config.yaml');
}

function mapProviderToIdeId(provider) {
  if (provider === 'claude') return 'claude-code';
  if (provider === 'codex') return 'codex';
  return provider;
}

function mapIdeIdToProvider(ideId) {
  const normalized = String(ideId || '').toLowerCase().trim();
  if (normalized === 'claude-code' || normalized === 'claude') return 'claude';
  if (normalized === 'codex') return 'codex';
  return normalized;
}

class CLISwitcher extends EventEmitter {
  constructor(config = {}) {
    super();

    this.config = config;
    this.providers = { ...CLI_PROVIDERS, ...(config.providers || {}) };
    this.providerHistory = [];
    this.switchTimestamp = null;
    this._availabilityCache = new Map();
    this._coreConfigPath = config.coreConfigPath || defaultCoreConfigPath();
    this._maxHistory = Number(config.maxHistory || 20);

    const persisted = this._readPersistedProvider();
    this.currentProvider = persisted || config.initialProvider || 'claude';
    if (!this.providers[this.currentProvider]) {
      this.currentProvider = 'claude';
    }
  }

  getCurrentProvider() {
    return this.currentProvider;
  }

  getProviders() {
    return Object.entries(this.providers).map(([id, provider]) => ({
      id,
      ...provider
    }));
  }

  detectCommand(transcript) {
    const raw = String(transcript || '');
    const text = trimWakeWord(raw);
    if (!text) return null;

    for (const [provider, details] of Object.entries(this.providers)) {
      const phrases = Array.isArray(details.activationPhrases) ? details.activationPhrases : [];
      for (const phrase of phrases) {
        const phraseNorm = String(phrase || '').trim().toLowerCase();
        if (!phraseNorm) continue;
        if (text === phraseNorm || text.includes(phraseNorm)) {
          return { provider, phrase: phraseNorm, transcript: raw };
        }
      }
    }

    return null;
  }

  isProviderAvailable(provider) {
    const providerId = String(provider || '').toLowerCase().trim();
    const metadata = this.providers[providerId];
    if (!metadata) return false;

    const cached = this._availabilityCache.get(providerId);
    if (cached && Date.now() - cached.checkedAt < 10_000) {
      return cached.available;
    }

    const command = metadata.command || providerId;
    let available = false;

    try {
      const res = spawnSync(command, ['--version'], {
        stdio: 'ignore',
        timeout: 3_000
      });
      available = !res.error;
    } catch (_) {
      available = false;
    }

    if (!available) {
      try {
        const probe = spawnSync('sh', ['-lc', `command -v ${command}`], {
          stdio: 'ignore',
          timeout: 3_000
        });
        available = probe.status === 0 && !probe.error;
      } catch (_) {
        available = false;
      }
    }

    this._availabilityCache.set(providerId, { available, checkedAt: Date.now() });
    return available;
  }

  async switch(provider) {
    const target = String(provider || '').toLowerCase().trim();
    const from = this.currentProvider;

    if (!this.providers[target]) {
      const error = this._makeError('INVALID_PROVIDER', `Unknown provider: ${provider}`);
      this.emit('switch_failed', target, error);
      return { success: false, from, to: target, error };
    }

    if (from === target) {
      return {
        success: true,
        from,
        to: target,
        changed: false,
        switchTimestamp: this.switchTimestamp
      };
    }

    if (!this.isProviderAvailable(target)) {
      const error = this._makeError('PROVIDER_UNAVAILABLE', `Provider command not available: ${target}`);
      this.emit('switch_failed', target, error);
      return { success: false, from, to: target, error };
    }

    try {
      this.currentProvider = target;
      this.switchTimestamp = new Date().toISOString();
      this.providerHistory.push({
        from,
        to: target,
        timestamp: this.switchTimestamp
      });
      if (this.providerHistory.length > this._maxHistory) {
        this.providerHistory.splice(0, this.providerHistory.length - this._maxHistory);
      }

      const persistResult = this._persistProvider(target);
      this.emit('switched', from, target);

      return {
        success: true,
        from,
        to: target,
        changed: true,
        persisted: persistResult.success,
        persistError: persistResult.success ? null : persistResult.error,
        switchTimestamp: this.switchTimestamp
      };
    } catch (err) {
      this.currentProvider = from;
      const error = this._makeError('SWITCH_FAILED', err.message || 'Failed to switch provider');
      this.emit('switch_failed', target, error);
      return { success: false, from, to: target, error };
    }
  }

  _makeError(code, message) {
    return { code, message };
  }

  _readPersistedProvider() {
    if (!yaml) return null;
    if (!this._coreConfigPath) return null;

    try {
      if (!fs.existsSync(this._coreConfigPath)) return null;
      const raw = fs.readFileSync(this._coreConfigPath, 'utf8');
      const parsed = yaml.load(raw) || {};
      const ide = parsed.ide || {};
      const selected = ide.selected;

      if (typeof selected === 'string') {
        const provider = mapIdeIdToProvider(selected);
        return this.providers[provider] ? provider : null;
      }

      if (Array.isArray(selected)) {
        for (const item of selected) {
          const provider = mapIdeIdToProvider(item);
          if (this.providers[provider]) {
            return provider;
          }
        }
      }

      return null;
    } catch (_) {
      return null;
    }
  }

  _persistProvider(provider) {
    if (!yaml) {
      return { success: false, error: this._makeError('YAML_UNAVAILABLE', 'js-yaml is not installed') };
    }
    if (!this._coreConfigPath) {
      return { success: false, error: this._makeError('CONFIG_PATH_MISSING', 'core-config path is not configured') };
    }

    try {
      const dir = path.dirname(this._coreConfigPath);
      fs.mkdirSync(dir, { recursive: true });

      let config = {};
      if (fs.existsSync(this._coreConfigPath)) {
        const raw = fs.readFileSync(this._coreConfigPath, 'utf8');
        config = yaml.load(raw) || {};
      }

      if (!config.ide || typeof config.ide !== 'object') {
        config.ide = {};
      }
      const ideProviderId = mapProviderToIdeId(provider);
      if (Array.isArray(config.ide.selected)) {
        const unique = new Set(config.ide.selected.map((x) => String(x)));
        unique.delete('claude-code');
        unique.delete('claude');
        unique.delete('codex');
        config.ide.selected = [ideProviderId, ...unique];
      } else if (typeof config.ide.selected === 'string' && config.ide.selected) {
        const existing = String(config.ide.selected);
        if (existing !== ideProviderId) {
          config.ide.selected = [ideProviderId, existing];
        } else {
          config.ide.selected = [ideProviderId];
        }
      } else {
        config.ide.selected = [ideProviderId];
      }

      const content = yaml.dump(config, { indent: 2, lineWidth: 120 });
      fs.writeFileSync(this._coreConfigPath, content, 'utf8');
      return { success: true };
    } catch (err) {
      return {
        success: false,
        error: this._makeError('PERSIST_FAILED', err.message || 'Unable to persist provider')
      };
    }
  }
}

module.exports = {
  CLISwitcher,
  CLI_PROVIDERS
};
