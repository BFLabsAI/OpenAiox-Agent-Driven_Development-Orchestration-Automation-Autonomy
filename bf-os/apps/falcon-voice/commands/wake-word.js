'use strict';

const { EventEmitter } = require('events');

class WakeWordDetector extends EventEmitter {
  constructor(config = {}) {
    super();

    this.config = {
      wake_word: 'olá falcon',
      wake_word_variations: ['olá falcon', 'oi falcon', 'hey falcon', 'falcon'],
      case_sensitive: false,
      allow_partial: true,
      activation_timeout: 15000,
      ...config,
    };

    this.isActivated = false;
    this.lastActivationTime = null;
    this.activationTimer = null;
    this.wakeWords = this._normalizeWakeWords([
      this.config.wake_word,
      ...(Array.isArray(this.config.wake_word_variations) ? this.config.wake_word_variations : []),
    ]);
  }

  check(transcript) {
    const text = this._normalizeTranscript(transcript);
    if (!text) {
      return false;
    }

    const matched = this._findMatch(text, false);
    if (!matched) {
      return false;
    }

    this._activate(transcript, matched);
    return true;
  }

  checkPartial(transcript) {
    if (!this.config.allow_partial) {
      return false;
    }

    const text = this._normalizeTranscript(transcript);
    if (!text) {
      return false;
    }

    const matched = this._findMatch(text, true);
    if (!matched) {
      return false;
    }

    this._activate(transcript, matched);
    return true;
  }

  deactivate(reason = 'manual') {
    if (!this.isActivated) {
      return;
    }

    this.isActivated = false;
    if (this.activationTimer) {
      clearTimeout(this.activationTimer);
      this.activationTimer = null;
    }

    this.emit('deactivated', {
      reason,
      at: Date.now(),
    });
  }

  getWakeWords() {
    return [...this.wakeWords];
  }

  addWakeWord(phrase) {
    const normalized = this._normalizePhrase(phrase);
    if (!normalized) {
      return false;
    }

    if (!this.wakeWords.includes(normalized)) {
      this.wakeWords.push(normalized);
    }

    return true;
  }

  removeWakeWord(phrase) {
    const normalized = this._normalizePhrase(phrase);
    const previousLength = this.wakeWords.length;
    this.wakeWords = this.wakeWords.filter((word) => word !== normalized);
    return this.wakeWords.length < previousLength;
  }

  extractCommand(transcript) {
    const text = this._normalizeTranscript(transcript);
    for (const wakeWord of this.wakeWords) {
      const idx = text.indexOf(wakeWord);
      if (idx >= 0) {
        return text.slice(idx + wakeWord.length).trim();
      }
    }

    return text;
  }

  _activate(originalText, wakeWord) {
    const now = Date.now();
    const wasActivated = this.isActivated;

    this.isActivated = true;
    this.lastActivationTime = now;
    this.emit('detected', {
      transcript: originalText,
      wakeWord,
      at: now,
    });

    if (!wasActivated) {
      this.emit('activated', {
        transcript: originalText,
        wakeWord,
        at: now,
      });
    }

    this._armTimeout();
  }

  _armTimeout() {
    if (this.activationTimer) {
      clearTimeout(this.activationTimer);
      this.activationTimer = null;
    }

    const timeoutMs = Number(this.config.activation_timeout);
    if (!Number.isFinite(timeoutMs) || timeoutMs <= 0) {
      return;
    }

    this.activationTimer = setTimeout(() => {
      this.deactivate('timeout');
    }, timeoutMs);
  }

  _findMatch(text, allowPrefixOnly) {
    for (const wakeWord of this.wakeWords) {
      if (text.includes(wakeWord)) {
        return wakeWord;
      }

      if (allowPrefixOnly) {
        if (wakeWord.startsWith(text) || text.startsWith(wakeWord.slice(0, Math.max(2, wakeWord.length - 2)))) {
          return wakeWord;
        }
      }

      const distance = this._levenshtein(text, wakeWord);
      if (distance <= 1 || (wakeWord.length >= 6 && distance <= 2 && text.includes('falcon'))) {
        return wakeWord;
      }
    }

    return null;
  }

  _normalizeWakeWords(words) {
    const unique = new Set();
    for (const word of words) {
      const normalized = this._normalizePhrase(word);
      if (normalized) {
        unique.add(normalized);
      }
    }
    return [...unique];
  }

  _normalizeTranscript(transcript) {
    return this._normalizePhrase(transcript);
  }

  _normalizePhrase(input) {
    if (input === undefined || input === null) {
      return '';
    }

    let text = String(input).trim();
    if (!this.config.case_sensitive) {
      text = text.toLowerCase();
    }

    return text
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^\w\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  _levenshtein(a, b) {
    if (a === b) {
      return 0;
    }

    if (!a || !b) {
      return Math.max(a.length, b.length);
    }

    const dp = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0));

    for (let i = 0; i <= a.length; i += 1) {
      dp[i][0] = i;
    }

    for (let j = 0; j <= b.length; j += 1) {
      dp[0][j] = j;
    }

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
}

module.exports = {
  WakeWordDetector,
};
