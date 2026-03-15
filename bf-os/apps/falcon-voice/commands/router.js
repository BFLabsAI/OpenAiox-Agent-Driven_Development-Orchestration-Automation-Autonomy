'use strict';

const defaultRegistryModule = require('./registry');

function normalizeText(input) {
  return String(input || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\w\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function levenshtein(a, b) {
  if (a === b) return 0;
  if (!a || !b) return Math.max(a.length, b.length);

  const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i += 1) dp[i][0] = i;
  for (let j = 0; j <= b.length; j += 1) dp[0][j] = j;

  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }

  return dp[a.length][b.length];
}

function similarityScore(text, pattern) {
  if (!text || !pattern) {
    return 0;
  }

  if (text === pattern) {
    return 1;
  }

  if (text.includes(pattern)) {
    return Math.max(0.75, pattern.length / text.length);
  }

  const textTokens = text.split(' ').filter(Boolean);
  const patternTokens = pattern.split(' ').filter(Boolean);
  const overlap = patternTokens.filter((token) => textTokens.includes(token)).length;
  const tokenScore = patternTokens.length ? overlap / patternTokens.length : 0;

  const distance = levenshtein(text, pattern);
  const maxLen = Math.max(text.length, pattern.length, 1);
  const distanceScore = 1 - distance / maxLen;

  return Math.max(0, Math.min(1, tokenScore * 0.6 + distanceScore * 0.4));
}

class CommandRouter {
  constructor(config = {}, registry = null) {
    this.config = config;
    this.commands = new Map();

    const source = registry || defaultRegistryModule.VOICE_COMMANDS || {};
    for (const [id, cmd] of Object.entries(source)) {
      this.addCommand(id, cmd.patterns || [], {
        category: cmd.category || 'system',
        description: cmd.description || '',
        handler: cmd.handler || null,
        params: cmd.params || {},
      });
    }
  }

  route(transcript) {
    const originalText = String(transcript || '').trim();
    const normalized = this._stripWakeWord(normalizeText(originalText));

    if (!normalized) {
      return {
        type: 'ai_query',
        action: 'ask_ai',
        params: {},
        confidence: 0,
        originalText,
      };
    }

    const candidates = [];
    for (const [id, cmd] of this.commands.entries()) {
      if (!Array.isArray(cmd.patterns) || cmd.patterns.length === 0) {
        continue;
      }

      let best = 0;
      for (const rawPattern of cmd.patterns) {
        const pattern = normalizeText(rawPattern);
        if (!pattern || pattern === '*') {
          continue;
        }
        best = Math.max(best, similarityScore(normalized, pattern));
      }

      if (best > 0) {
        candidates.push({ id, score: best, cmd });
      }
    }

    candidates.sort((a, b) => b.score - a.score);

    if (candidates.length === 0 || candidates[0].score < 0.55) {
      return {
        type: 'ai_query',
        action: 'ask_ai',
        params: {},
        confidence: Math.max(0.35, candidates[0] ? candidates[0].score : 0),
        originalText,
      };
    }

    const top = candidates[0];
    const second = candidates[1];

    let confidence = top.score;
    if (second && top.score - second.score < 0.12) {
      confidence = Math.max(0.5, top.score - 0.15);
    }

    const type = this._categoryToType(top.cmd.category);
    return {
      type,
      action: top.id,
      params: { ...(top.cmd.params || {}) },
      confidence: Number(confidence.toFixed(2)),
      originalText,
    };
  }

  addCommand(id, patterns, handler = {}) {
    if (!id || typeof id !== 'string') {
      throw new TypeError('Command id must be a string');
    }

    const safePatterns = Array.isArray(patterns) ? patterns.map((item) => String(item)) : [];
    this.commands.set(id, {
      id,
      patterns: safePatterns,
      category: handler.category || 'system',
      description: handler.description || '',
      handler: handler.handler || null,
      params: handler.params || {},
    });
  }

  removeCommand(id) {
    return this.commands.delete(id);
  }

  listCommands() {
    return [...this.commands.values()].map((cmd) => ({ ...cmd }));
  }

  _stripWakeWord(text) {
    const wakeWords = [
      'ola falcon',
      'oi falcon',
      'hey falcon',
      'falcon',
      ...((this.config.voice && this.config.voice.wake_word_variations) || []),
      (this.config.voice && this.config.voice.wake_word) || '',
    ]
      .map(normalizeText)
      .filter(Boolean);

    for (const wake of wakeWords) {
      if (text.startsWith(wake)) {
        return text.slice(wake.length).trim();
      }
    }

    return text;
  }

  _categoryToType(category) {
    if (category === 'provider') {
      return 'switch_provider';
    }

    if (category === 'ai') {
      return 'ai_query';
    }

    return 'command';
  }
}

module.exports = {
  CommandRouter,
};
