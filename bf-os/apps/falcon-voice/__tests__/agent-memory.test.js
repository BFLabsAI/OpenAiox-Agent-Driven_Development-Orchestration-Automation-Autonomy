'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const {
  BufferMemory,
  VectorStoreMemory,
  FalconMemory,
} = require('../agent/memory');

describe('agent memory', () => {
  test('BufferMemory trims messages to token window', () => {
    const memory = new BufferMemory({ max_tokens: 4 });

    memory.addMessage('user', 'one two three');
    memory.addMessage('assistant', 'four five');

    const messages = memory.getMessages();
    expect(messages).toHaveLength(1);
    expect(messages[0].content).toBe('four five');
  });

  test('VectorStoreMemory enforces max items and ranks results', () => {
    const vector = new VectorStoreMemory({ max_items: 2 });

    vector.add('deploy worker status green');
    vector.add('qa run completed with warnings');
    vector.add('switch to codex provider');

    expect(vector.items).toHaveLength(2);

    const results = vector.query('switch codex', 5);
    expect(results[0].text).toContain('codex');
  });

  test('FalconMemory saves and loads session files safely', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-memory-'));

    try {
      const persistence = { enabled: true, root_dir: dir, storage_dir: dir };
      const memory = new FalconMemory({ type: 'combined', persistence, max_tokens: 200 });
      memory.addMessage('user', 'show me workers list', { source: 'voice' });
      memory.addMessage('assistant', 'workers are healthy');

      const saved = await memory.saveMemory('session/unsafe');
      expect(saved.success).toBe(true);
      expect(saved.path).toContain('session_unsafe.json');

      const loaded = new FalconMemory({ persistence });
      const loadResult = await loaded.loadMemory('session/unsafe');

      expect(loadResult.success).toBe(true);
      expect(loaded.getMessages()).toHaveLength(2);
      expect(loaded.getRelevantContext('workers', 2).length).toBeGreaterThan(0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('loadMemory returns NOT_FOUND for missing session', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-memory-miss-'));
    try {
      const memory = new FalconMemory({
        persistence: { enabled: true, root_dir: dir, storage_dir: dir },
      });
      const result = await memory.loadMemory('does-not-exist');

      expect(result.success).toBe(false);
      expect(result.error.code).toBe('NOT_FOUND');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
