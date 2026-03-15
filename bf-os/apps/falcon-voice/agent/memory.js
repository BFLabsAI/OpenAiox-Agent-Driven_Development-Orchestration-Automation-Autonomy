/**
 * Falcon conversation memory with optional persistence.
 * Includes buffer memory and a lightweight vector-like fallback store.
 */

const fs = require('fs');
const path = require('path');

class BufferMemory {
  constructor(config = {}) {
    this.maxTokens = Number(config.max_tokens || config.maxTokens || 4000);
    this.messages = [];
  }

  addMessage(role, content, meta = {}) {
    const msg = {
      role: String(role || 'system'),
      content: String(content || ''),
      timestamp: new Date().toISOString(),
      meta: meta || {}
    };
    this.messages.push(msg);
    this._trimToWindow();
    return msg;
  }

  getMessages() {
    return this.messages.slice();
  }

  clear() {
    this.messages = [];
  }

  serialize() {
    return {
      maxTokens: this.maxTokens,
      messages: this.getMessages()
    };
  }

  load(serialized) {
    if (!serialized || !Array.isArray(serialized.messages)) return;
    this.messages = serialized.messages
      .filter((m) => m && typeof m.content === 'string')
      .map((m) => ({
        role: String(m.role || 'system'),
        content: m.content,
        timestamp: m.timestamp || new Date().toISOString(),
        meta: m.meta || {}
      }));
    this._trimToWindow();
  }

  _trimToWindow() {
    // Approximate tokens by word count to avoid heavyweight tokenizers.
    let total = this._estimateTokens(this.messages);
    while (this.messages.length > 0 && total > this.maxTokens) {
      this.messages.shift();
      total = this._estimateTokens(this.messages);
    }
  }

  _estimateTokens(messages) {
    let count = 0;
    for (const msg of messages) {
      count += String(msg.content || '').split(/\s+/).filter(Boolean).length;
    }
    return count;
  }
}

class VectorStoreMemory {
  constructor(config = {}) {
    this.enabled = config.enabled !== false;
    this.maxItems = Number(config.max_items || config.maxItems || 200);
    this.items = [];
  }

  add(text, metadata = {}) {
    const value = String(text || '').trim();
    if (!value) return null;

    const item = {
      text: value,
      metadata,
      timestamp: new Date().toISOString()
    };
    this.items.push(item);
    if (this.items.length > this.maxItems) {
      this.items.shift();
    }
    return item;
  }

  query(searchText, limit = 5) {
    const queryText = String(searchText || '').toLowerCase().trim();
    if (!queryText) return [];

    const scored = this.items.map((item) => {
      const score = this._score(queryText, item.text.toLowerCase());
      return { item, score };
    });

    return scored
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, Math.max(1, Number(limit || 5)))
      .map((x) => x.item);
  }

  clear() {
    this.items = [];
  }

  serialize() {
    return {
      enabled: this.enabled,
      maxItems: this.maxItems,
      items: this.items.slice()
    };
  }

  load(serialized) {
    if (!serialized || !Array.isArray(serialized.items)) return;
    this.items = serialized.items
      .filter((it) => it && typeof it.text === 'string')
      .map((it) => ({
        text: it.text,
        metadata: it.metadata || {},
        timestamp: it.timestamp || new Date().toISOString()
      }));
  }

  _score(query, text) {
    if (!text) return 0;
    if (text.includes(query)) return query.length;
    const words = query.split(/\s+/).filter(Boolean);
    if (words.length === 0) return 0;
    let score = 0;
    for (const word of words) {
      if (text.includes(word)) score += word.length;
    }
    return score;
  }
}

class FalconMemory {
  constructor(config = {}) {
    this.config = config;
    this.type = String(config.type || 'buffer');
    const persistence = config.persistence && typeof config.persistence === 'object'
      ? config.persistence
      : {};
    this.persistenceEnabled = persistence.enabled === true;
    this.persistenceRoot = path.resolve(
      persistence.root_dir
      || persistence.rootDir
      || process.cwd()
    );
    this.storageDir = path.resolve(
      persistence.storage_dir
      || persistence.storageDir
      || path.join(this.persistenceRoot, '.falcon-memory')
    );
    this.fileMode = normalizeMode(persistence.file_mode || persistence.fileMode, 0o600);
    this.dirMode = normalizeMode(persistence.dir_mode || persistence.dirMode, 0o700);
    this.buffer = new BufferMemory(config);
    this.vector = new VectorStoreMemory(config.vector || {});
  }

  addMessage(role, content, meta = {}) {
    const saved = this.buffer.addMessage(role, content, meta);
    if (this.type === 'vector' || this.type === 'combined') {
      this.vector.add(content, { role, ...meta });
    }
    return saved;
  }

  getMessages() {
    return this.buffer.getMessages();
  }

  getRelevantContext(query, limit = 5) {
    if (this.type === 'vector' || this.type === 'combined') {
      return this.vector.query(query, limit);
    }
    return [];
  }

  clear() {
    this.buffer.clear();
    this.vector.clear();
  }

  async saveMemory(sessionId = 'default') {
    if (!this.persistenceEnabled) {
      return {
        success: false,
        path: null,
        error: { code: 'PERSISTENCE_DISABLED', message: 'Memory persistence is disabled' }
      };
    }

    const scopeCheck = this._validateStorageScope();
    if (!scopeCheck.success) {
      return scopeCheck;
    }

    const target = this._sessionPath(sessionId);
    const payload = {
      type: this.type,
      savedAt: new Date().toISOString(),
      buffer: this.buffer.serialize(),
      vector: this.vector.serialize()
    };

    try {
      await fs.promises.mkdir(path.dirname(target), { recursive: true, mode: this.dirMode });
      await fs.promises.chmod(path.dirname(target), this.dirMode).catch(() => {});
      await fs.promises.writeFile(target, JSON.stringify(payload, null, 2), { encoding: 'utf8', mode: this.fileMode });
      await fs.promises.chmod(target, this.fileMode).catch(() => {});
      return { success: true, path: target };
    } catch (error) {
      return { success: false, path: target, error: this._toError(error, 'SAVE_FAILED') };
    }
  }

  async loadMemory(sessionId = 'default') {
    if (!this.persistenceEnabled) {
      return {
        success: false,
        path: null,
        error: { code: 'PERSISTENCE_DISABLED', message: 'Memory persistence is disabled' }
      };
    }

    const scopeCheck = this._validateStorageScope();
    if (!scopeCheck.success) {
      return scopeCheck;
    }

    const target = this._sessionPath(sessionId);

    try {
      const stat = await fs.promises.stat(target);
      if ((stat.mode & 0o077) !== 0) {
        return {
          success: false,
          path: target,
          error: { code: 'INSECURE_PERMISSIONS', message: 'Memory file permissions are too broad' }
        };
      }
      const raw = await fs.promises.readFile(target, 'utf8');
      const parsed = JSON.parse(raw);
      this.type = String(parsed.type || this.type || 'buffer');
      this.buffer.load(parsed.buffer);
      this.vector.load(parsed.vector);
      return { success: true, path: target };
    } catch (error) {
      if (error && error.code === 'ENOENT') {
        return { success: false, path: target, error: { code: 'NOT_FOUND', message: 'Session memory not found' } };
      }
      return { success: false, path: target, error: this._toError(error, 'LOAD_FAILED') };
    }
  }

  _sessionPath(sessionId) {
    const safe = String(sessionId || 'default').replace(/[^a-zA-Z0-9._-]/g, '_');
    return path.join(this.storageDir, `${safe}.json`);
  }

  _toError(error, fallbackCode) {
    return {
      code: (error && error.code) || fallbackCode,
      message: (error && error.message) || 'Unexpected memory error'
    };
  }

  _validateStorageScope() {
    if (!isWithinRoot(this.persistenceRoot, this.storageDir)) {
      return {
        success: false,
        path: this.storageDir,
        error: { code: 'STORAGE_PATH_NOT_ALLOWED', message: 'Storage directory escapes persistence root' }
      };
    }
    return { success: true };
  }
}

function createMemory(config = {}) {
  return new FalconMemory(config);
}

module.exports = {
  BufferMemory,
  VectorStoreMemory,
  FalconMemory,
  createMemory
};

function normalizeMode(value, fallback) {
  if (value === undefined || value === null || value === '') {
    return fallback;
  }
  if (typeof value === 'number' && Number.isInteger(value) && value >= 0) {
    return value;
  }
  const raw = String(value).trim();
  if (/^0?[0-7]{3}$/.test(raw)) {
    return parseInt(raw, 8);
  }
  return fallback;
}

function isWithinRoot(root, target) {
  const relative = path.relative(path.resolve(root), path.resolve(target));
  return relative === '' || (!relative.startsWith('..') && !path.isAbsolute(relative));
}
