'use strict';

const { EventEmitter } = require('events');

let spawn;

function makeChild({ stdout = '', stderr = '', closeCode = 0, spawnError = null } = {}) {
  const child = new EventEmitter();
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  child.stdin = { write: jest.fn(), end: jest.fn() };
  child.kill = jest.fn();

  process.nextTick(() => {
    if (spawnError) {
      child.emit('error', spawnError);
      return;
    }
    if (stdout) child.stdout.emit('data', Buffer.from(stdout));
    if (stderr) child.stderr.emit('data', Buffer.from(stderr));
    child.emit('close', closeCode);
  });

  return child;
}

describe('provider bridges', () => {
  function loadBridges() {
    jest.resetModules();
    jest.doMock('child_process', () => ({ spawn: jest.fn() }));
    ({ spawn } = require('child_process'));
    const { ClaudeBridge } = require('../providers/claude-bridge');
    const { CodexBridge } = require('../providers/codex-bridge');
    return { ClaudeBridge, CodexBridge };
  }

  afterEach(() => {
    jest.restoreAllMocks();
    if (spawn && typeof spawn.mockReset === 'function') {
      spawn.mockReset();
    }
  });

  test('ClaudeBridge caches availability probe and version', async () => {
    const { ClaudeBridge } = loadBridges();
    spawn.mockImplementation(() => makeChild({ stdout: 'claude 1.2.3\n', closeCode: 0 }));
    const bridge = new ClaudeBridge({ command: 'claude' });

    const first = await bridge.isAvailable();
    const second = await bridge.isAvailable();
    const status = await bridge.getStatus();

    expect(first).toBe(true);
    expect(second).toBe(true);
    expect(spawn).toHaveBeenCalledTimes(1);
    expect(status.version).toContain('claude 1.2.3');
  });

  test('CodexBridge returns CLI_UNAVAILABLE when probe fails', async () => {
    const { CodexBridge } = loadBridges();
    spawn.mockImplementation(() => makeChild({ spawnError: new Error('missing binary') }));
    const bridge = new CodexBridge({ command: 'codex' });

    const result = await bridge.execute('hello');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('CLI_UNAVAILABLE');
  });

  test('executeStreaming forwards chunk callbacks and returns response', async () => {
    const { ClaudeBridge } = loadBridges();
    spawn
      .mockImplementationOnce(() => makeChild({ stdout: 'claude 1.0\n', closeCode: 0 }))
      .mockImplementationOnce(() => makeChild({ stdout: 'hello chunked output', closeCode: 0 }));

    const bridge = new ClaudeBridge();
    const onChunk = jest.fn();

    const result = await bridge.executeStreaming('test prompt', onChunk);

    expect(result.success).toBe(true);
    expect(result.content).toContain('hello chunked output');
    expect(onChunk).toHaveBeenCalled();
  });

  test('non-zero process exit maps to NON_ZERO_EXIT error', async () => {
    const { CodexBridge } = loadBridges();
    spawn
      .mockImplementationOnce(() => makeChild({ stdout: 'codex 0.9\n', closeCode: 0 }))
      .mockImplementationOnce(() => makeChild({ stderr: 'bad request', closeCode: 2 }));

    const bridge = new CodexBridge();
    const result = await bridge.execute('prompt');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('NON_ZERO_EXIT');
    expect(result.error.message).toContain('bad request');
  });

  test('execute rejects empty prompt', async () => {
    const { ClaudeBridge } = loadBridges();
    const bridge = new ClaudeBridge();
    const result = await bridge.execute('   ');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('INVALID_PROMPT');
  });
});
