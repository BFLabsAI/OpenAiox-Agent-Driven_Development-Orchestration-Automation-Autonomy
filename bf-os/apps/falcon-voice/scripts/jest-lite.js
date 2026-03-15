#!/usr/bin/env node
'use strict';

const fs = require('fs');
const path = require('path');
const Module = require('module');

const testsRoot = path.resolve(__dirname, '..', '__tests__');

const rootSuite = createSuite('root', null);
let currentSuite = rootSuite;
let currentTestFile = null;

const spies = [];
const mockFactories = new Map();
const mockValues = new Map();

let fakeTimers = null;
const realTimers = {
  setTimeout: global.setTimeout,
  clearTimeout: global.clearTimeout,
  setInterval: global.setInterval,
  clearInterval: global.clearInterval,
  setImmediate: global.setImmediate,
  clearImmediate: global.clearImmediate,
};

const originalModuleLoad = Module._load;
const realProcessExit = process.exit.bind(process);
const DEFAULT_TEST_TIMEOUT_MS = Number(process.env.JEST_LITE_TIMEOUT_MS || 8000);

class ProcessExitInterceptError extends Error {
  constructor(code) {
    super(`process.exit(${code}) was called during tests`);
    this.name = 'ProcessExitInterceptError';
    this.code = Number(code || 0);
  }
}

process.exit = (code) => {
  throw new ProcessExitInterceptError(code);
};
Module._load = function patchedModuleLoad(request, parent, isMain) {
  if (mockValues.has(request)) {
    return mockValues.get(request);
  }

  let resolved;
  try {
    resolved = Module._resolveFilename(request, parent);
  } catch (_error) {
    resolved = null;
  }

  if (resolved && mockValues.has(resolved)) {
    return mockValues.get(resolved);
  }

  if (mockFactories.has(request)) {
    const value = mockFactories.get(request)();
    mockValues.set(request, value);
    return value;
  }

  if (resolved && mockFactories.has(resolved)) {
    const value = mockFactories.get(resolved)();
    mockValues.set(resolved, value);
    return value;
  }

  return originalModuleLoad(request, parent, isMain);
};

function createSuite(name, parent) {
  return {
    name,
    parent,
    suites: [],
    tests: [],
    beforeAllHooks: [],
    afterAllHooks: [],
    beforeEachHooks: [],
    afterEachHooks: [],
  };
}

global.describe = (name, fn) => {
  const suite = createSuite(name, currentSuite);
  currentSuite.suites.push(suite);
  const prev = currentSuite;
  currentSuite = suite;
  try {
    fn();
  } finally {
    currentSuite = prev;
  }
};

global.test = (name, fn) => {
  currentSuite.tests.push({ name, fn, file: currentTestFile });
};

global.it = global.test;

global.beforeEach = (fn) => {
  currentSuite.beforeEachHooks.push(fn);
};

global.afterEach = (fn) => {
  currentSuite.afterEachHooks.push(fn);
};

global.beforeAll = (fn) => {
  currentSuite.beforeAllHooks.push(fn);
};

global.afterAll = (fn) => {
  currentSuite.afterAllHooks.push(fn);
};

global.expect = createExpect;
expect.objectContaining = (obj) => ({ __matcher: 'objectContaining', value: obj });
expect.arrayContaining = (arr) => ({ __matcher: 'arrayContaining', value: arr });
expect.any = (ctor) => ({ __matcher: 'any', value: ctor });
expect.stringContaining = (text) => ({ __matcher: 'stringContaining', value: String(text) });

const jestApi = {
  fn(impl) {
    const fn = function mockFn(...args) {
      fn.mock.calls.push(args);
      try {
        const nextImpl = fn._onceQueue.length > 0 ? fn._onceQueue.shift() : fn._impl;
        const out = nextImpl ? nextImpl.apply(this, args) : undefined;
        fn.mock.results.push({ type: 'return', value: out });
        return out;
      } catch (error) {
        fn.mock.results.push({ type: 'throw', value: error });
        throw error;
      }
    };
    fn.mock = { calls: [], results: [] };
    fn._impl = impl || null;
    fn._onceQueue = [];
    fn.mockImplementation = (nextImpl) => {
      fn._impl = nextImpl;
      return fn;
    };
    fn.mockImplementationOnce = (nextImpl) => {
      fn._onceQueue.push(nextImpl);
      return fn;
    };
    fn.mockReturnValue = (value) => {
      fn._impl = () => value;
      return fn;
    };
    fn.mockReturnValueOnce = (value) => {
      fn._onceQueue.push(() => value);
      return fn;
    };
    fn.mockResolvedValue = (value) => {
      fn._impl = () => Promise.resolve(value);
      return fn;
    };
    fn.mockResolvedValueOnce = (value) => {
      fn._onceQueue.push(() => Promise.resolve(value));
      return fn;
    };
    fn.mockRejectedValue = (error) => {
      fn._impl = () => Promise.reject(error);
      return fn;
    };
    fn.mockRejectedValueOnce = (error) => {
      fn._onceQueue.push(() => Promise.reject(error));
      return fn;
    };
    fn.mockClear = () => {
      fn.mock.calls = [];
      fn.mock.results = [];
      return fn;
    };
    fn.mockReset = () => {
      fn.mock.calls = [];
      fn.mock.results = [];
      fn._impl = null;
      fn._onceQueue = [];
      return fn;
    };
    fn.mockReturnThis = () => {
      fn._impl = function returnThis() { return this; };
      return fn;
    };
    return fn;
  },

  spyOn(target, key) {
    if (!target || typeof target !== 'object' && typeof target !== 'function') {
      throw new Error('Cannot spyOn non-object target');
    }
    const original = target[key];
    if (typeof original !== 'function') {
      throw new Error(`Cannot spyOn ${String(key)} because it is not a function`);
    }
    const spy = jestApi.fn(function spyImpl(...args) {
      return original.apply(this, args);
    });
    spy.mockRestore = () => {
      target[key] = original;
    };
    target[key] = spy;
    spies.push(spy);
    return spy;
  },

  restoreAllMocks() {
    while (spies.length > 0) {
      const spy = spies.pop();
      if (spy && typeof spy.mockRestore === 'function') {
        spy.mockRestore();
      }
    }
    jestApi.clearAllMocks();
    jestApi.unmockAll();
  },

  clearAllMocks() {
    for (const spy of spies) {
      if (spy && typeof spy.mockClear === 'function') {
        spy.mockClear();
      }
    }
  },

  resetModules() {
    for (const key of Object.keys(require.cache)) {
      if (key.includes('/BF-OS/apps/falcon-voice/')) {
        delete require.cache[key];
      }
    }
  },

  isolateModules(fn) {
    const before = new Set(Object.keys(require.cache));
    try {
      fn();
    } finally {
      for (const key of Object.keys(require.cache)) {
        if (!before.has(key) && key.includes('/BF-OS/apps/falcon-voice/')) {
          delete require.cache[key];
        }
      }
    }
  },

  doMock(modulePath, factory) {
    const key = resolveModuleKey(modulePath, currentTestFile);
    mockFactories.set(key, factory);
    mockValues.delete(key);
  },

  mock(modulePath, factory) {
    return jestApi.doMock(modulePath, factory);
  },

  unmockAll() {
    mockFactories.clear();
    mockValues.clear();
  },

  useFakeTimers() {
    if (fakeTimers) return;
    fakeTimers = {
      now: 0,
      queue: [],
      nextId: 1,
    };

    global.setTimeout = (fn, ms = 0, ...args) => {
      const id = fakeTimers.nextId++;
      fakeTimers.queue.push({ id, at: fakeTimers.now + Number(ms || 0), fn, args, repeatMs: null });
      fakeTimers.queue.sort((a, b) => a.at - b.at);
      return id;
    };

    global.setInterval = (fn, ms = 0, ...args) => {
      const id = fakeTimers.nextId++;
      const repeatMs = Math.max(1, Number(ms || 0));
      fakeTimers.queue.push({ id, at: fakeTimers.now + repeatMs, fn, args, repeatMs });
      fakeTimers.queue.sort((a, b) => a.at - b.at);
      return id;
    };

    global.clearTimeout = (id) => {
      fakeTimers.queue = fakeTimers.queue.filter((item) => item.id !== id);
    };
    global.clearInterval = global.clearTimeout;
    global.setImmediate = (fn, ...args) => global.setTimeout(fn, 0, ...args);
    global.clearImmediate = global.clearTimeout;
  },

  useRealTimers() {
    fakeTimers = null;
    global.setTimeout = realTimers.setTimeout;
    global.clearTimeout = realTimers.clearTimeout;
    global.setInterval = realTimers.setInterval;
    global.clearInterval = realTimers.clearInterval;
    global.setImmediate = realTimers.setImmediate;
    global.clearImmediate = realTimers.clearImmediate;
  },

  advanceTimersByTime(ms) {
    if (!fakeTimers) return;
    const targetNow = fakeTimers.now + Number(ms || 0);
    while (true) {
      fakeTimers.queue.sort((a, b) => a.at - b.at);
      const next = fakeTimers.queue[0];
      if (!next || next.at > targetNow) {
        break;
      }

      fakeTimers.queue.shift();
      fakeTimers.now = next.at;
      next.fn(...next.args);

      if (next.repeatMs !== null) {
        next.at += next.repeatMs;
        fakeTimers.queue.push(next);
      }
    }
    fakeTimers.now = targetNow;
  },

  async advanceTimersByTimeAsync(ms) {
    if (!fakeTimers) {
      await Promise.resolve();
      return;
    }

    // Let pending microtasks / nextTick / stream events queue timers first.
    await flushEventLoopTurn();
    jestApi.advanceTimersByTime(ms);

    // Flush timers queued by microtasks triggered by the first advancement.
    for (let i = 0; i < 3; i += 1) {
      await flushEventLoopTurn();
      jestApi.advanceTimersByTime(0);
    }
  },
};

global.jest = jestApi;

function resolveModuleKey(modulePath, filePath) {
  try {
    if (filePath) {
      const req = Module.createRequire(filePath);
      return req.resolve(modulePath);
    }
  } catch (_error) {
    // Fallback below.
  }
  return modulePath;
}

function createExpect(received) {
  const api = {
    toBe(expected) {
      if (received !== expected) fail(`Expected ${format(received)} to be ${format(expected)}`);
    },

    toEqual(expected) {
      if (!matchValue(received, expected)) {
        fail(`Expected ${format(received)} to equal ${format(expected)}`);
      }
    },

    toContain(expected) {
      if (typeof received === 'string') {
        if (!received.includes(expected)) fail(`Expected string to contain ${format(expected)}`);
        return;
      }
      if (Array.isArray(received)) {
        if (!received.some((item) => matchValue(item, expected))) {
          fail(`Expected array to contain ${format(expected)}`);
        }
        return;
      }
      fail('toContain expects string or array');
    },

    toHaveLength(expected) {
      if (!received || received.length !== expected) fail(`Expected length ${expected}, got ${received && received.length}`);
    },

    toBeTruthy() {
      if (!received) fail(`Expected value to be truthy, got ${format(received)}`);
    },

    toBeFalsy() {
      if (received) fail(`Expected value to be falsy, got ${format(received)}`);
    },

    toBeNull() {
      if (received !== null) fail(`Expected null, got ${format(received)}`);
    },

    toBeDefined() {
      if (received === undefined) fail('Expected value to be defined');
    },

    toBeUndefined() {
      if (received !== undefined) fail(`Expected value to be undefined, got ${format(received)}`);
    },

    toBeGreaterThan(expected) {
      if (!(received > expected)) fail(`Expected ${received} > ${expected}`);
    },

    toBeGreaterThanOrEqual(expected) {
      if (!(received >= expected)) fail(`Expected ${received} >= ${expected}`);
    },

    toBeLessThan(expected) {
      if (!(received < expected)) fail(`Expected ${received} < ${expected}`);
    },

    toBeCloseTo(expected, precision = 2) {
      const tol = Math.pow(10, -precision) / 2;
      if (Math.abs(received - expected) > tol) {
        fail(`Expected ${received} to be close to ${expected} (precision ${precision})`);
      }
    },

    toBeInstanceOf(ctor) {
      if (!(received instanceof ctor)) fail(`Expected instance of ${ctor && ctor.name}`);
    },

    toHaveBeenCalled() {
      assertMock(received);
      if (received.mock.calls.length === 0) fail('Expected mock to have been called');
    },

    toHaveBeenCalledTimes(expected) {
      assertMock(received);
      const actual = received.mock.calls.length;
      if (actual !== expected) fail(`Expected mock to be called ${expected} times, got ${actual}`);
    },

    toHaveBeenCalledWith(...expectedArgs) {
      assertMock(received);
      const ok = received.mock.calls.some((args) => matchArgs(args, expectedArgs));
      if (!ok) fail(`Expected mock to be called with ${format(expectedArgs)}; got ${format(received.mock.calls)}`);
    },

    toMatchObject(expected) {
      if (!matchValue(received, expect.objectContaining(expected))) {
        fail(`Expected ${format(received)} to match object ${format(expected)}`);
      }
    },

    toThrow(expectedMessage) {
      if (typeof received !== 'function') fail('toThrow expects a function');
      let didThrow = false;
      try {
        received();
      } catch (error) {
        didThrow = true;
        const msg = error && error.message ? error.message : String(error);
        if (expectedMessage && !msg.includes(expectedMessage)) {
          fail(`Expected throw message to include ${expectedMessage}, got ${msg}`);
        }
      }
      if (!didThrow) fail('Expected function to throw');
    },
  };

  if (received && typeof received.then === 'function') {
    api.rejects = {
      async toThrow(expectedMessage) {
        try {
          await received;
          fail('Expected promise to reject');
        } catch (error) {
          const msg = error && error.message ? error.message : String(error);
          if (expectedMessage && !msg.includes(expectedMessage)) {
            fail(`Expected rejection message to include ${expectedMessage}, got ${msg}`);
          }
        }
      },
      async toMatchObject(expected) {
        try {
          await received;
          fail('Expected promise to reject');
        } catch (error) {
          if (!matchValue(error, expect.objectContaining(expected))) {
            fail(`Expected rejection to match ${format(expected)}, got ${format(error)}`);
          }
        }
      },
    };
  }

  return api;
}

function assertMock(fn) {
  if (!fn || !fn.mock || !Array.isArray(fn.mock.calls)) {
    fail('Expected a jest.fn()/spy mock');
  }
}

function matchArgs(actual, expected) {
  if (actual.length !== expected.length) return false;
  for (let i = 0; i < actual.length; i += 1) {
    if (!matchValue(actual[i], expected[i])) return false;
  }
  return true;
}

function matchValue(actual, expected) {
  if (expected && expected.__matcher === 'objectContaining') {
    if (!actual || typeof actual !== 'object') return false;
    for (const [k, v] of Object.entries(expected.value)) {
      if (!matchValue(actual[k], v)) return false;
    }
    return true;
  }

  if (expected && expected.__matcher === 'arrayContaining') {
    if (!Array.isArray(actual)) return false;
    return expected.value.every((item) => actual.some((candidate) => matchValue(candidate, item)));
  }

  if (expected && expected.__matcher === 'any') {
    const ctor = expected.value;
    if (ctor === String) return typeof actual === 'string';
    if (ctor === Number) return typeof actual === 'number';
    if (ctor === Boolean) return typeof actual === 'boolean';
    if (ctor === Function) return typeof actual === 'function';
    return actual instanceof ctor;
  }

  if (expected && expected.__matcher === 'stringContaining') {
    return typeof actual === 'string' && actual.includes(expected.value);
  }

  if (expected === actual) return true;

  if (Array.isArray(expected)) {
    if (!Array.isArray(actual) || actual.length !== expected.length) return false;
    for (let i = 0; i < expected.length; i += 1) {
      if (!matchValue(actual[i], expected[i])) return false;
    }
    return true;
  }

  if (expected && typeof expected === 'object') {
    if (!actual || typeof actual !== 'object') return false;
    const keys = Object.keys(expected);
    for (const key of keys) {
      if (!matchValue(actual[key], expected[key])) return false;
    }
    return true;
  }

  return false;
}

function format(value) {
  try {
    return JSON.stringify(value);
  } catch (_error) {
    return String(value);
  }
}

function fail(message) {
  throw new Error(message);
}

function flushEventLoopTurn() {
  return new Promise((resolve) => {
    realTimers.setImmediate(resolve);
  });
}

async function runWithTimeout(fn, timeoutMs) {
  let timerId = null;
  try {
    return await Promise.race([
      Promise.resolve().then(fn),
      new Promise((_, reject) => {
        timerId = realTimers.setTimeout(() => {
          reject(new Error(`Test timed out after ${timeoutMs}ms`));
        }, timeoutMs);
      }),
    ]);
  } finally {
    if (timerId !== null) {
      realTimers.clearTimeout(timerId);
    }
  }
}

function writeStdout(text) {
  fs.writeSync(1, text);
}

function writeStderr(text) {
  fs.writeSync(2, text);
}

function collectHooks(suite, key) {
  const chain = [];
  let cursor = suite;
  while (cursor) {
    chain.unshift(...cursor[key]);
    cursor = cursor.parent;
  }
  return chain;
}

function collectAfterHooks(suite) {
  const chain = [];
  let cursor = suite;
  while (cursor) {
    chain.push(...cursor.afterEachHooks);
    cursor = cursor.parent;
  }
  return chain;
}

async function runSuite(suite, indent = '') {
  let passed = 0;
  let failed = 0;
  let fatalError = null;

  try {
    for (const hook of suite.beforeAllHooks) {
      await hook();
    }

    for (const child of suite.suites) {
      const result = await runSuite(child, `${indent}${child.name ? '' : ''}`);
      passed += result.passed;
      failed += result.failed;
    }

    for (const t of suite.tests) {
      currentTestFile = t.file;
      const beforeHooks = collectHooks(suite, 'beforeEachHooks');
      const afterHooks = collectAfterHooks(suite);
      if (process.env.JEST_LITE_DEBUG === '1') {
        fs.writeSync(2, `[jest-lite] running "${suite.name}" :: ${t.name}\n`);
      }

      try {
        for (const hook of beforeHooks) {
          await hook();
        }
        await runWithTimeout(() => t.fn(), DEFAULT_TEST_TIMEOUT_MS);
        for (const hook of afterHooks) {
          await hook();
        }
        writeStdout(`✓ ${t.name}\n`);
        passed += 1;
      } catch (error) {
        try {
          for (const hook of afterHooks) {
            await hook();
          }
        } catch (_hookError) {
          // Ignore cleanup errors after failure.
        }
        writeStderr(`✗ ${t.name}\n`);
        writeStderr(`  ${error && error.stack ? error.stack : error}\n`);
        failed += 1;
      }
    }
  } catch (error) {
    fatalError = error;
    failed += 1;
    writeStderr(`✗ Suite "${suite.name}" setup failed\n`);
    writeStderr(`  ${error && error.stack ? error.stack : error}\n`);
  } finally {
    try {
      for (const hook of suite.afterAllHooks) {
        await hook();
      }
    } catch (error) {
      failed += 1;
      writeStderr(`✗ Suite "${suite.name}" teardown failed\n`);
      writeStderr(`  ${error && error.stack ? error.stack : error}\n`);
    }
  }

  if (fatalError) {
    return { passed, failed };
  }

  return { passed, failed };
}

function loadTestFiles() {
  const files = fs.readdirSync(testsRoot)
    .filter((file) => file.endsWith('.test.js'))
    .sort();

  for (const file of files) {
    if (process.env.JEST_LITE_DEBUG === '1') {
      fs.writeSync(2, `[jest-lite] loading ${file}\n`);
    }
    const full = path.join(testsRoot, file);
    currentTestFile = full;
    require(full);
  }
}

function countSuiteTests(suite) {
  let count = suite.tests.length;
  for (const child of suite.suites) {
    count += countSuiteTests(child);
  }
  return count;
}

(async () => {
  try {
    loadTestFiles();
    if (process.env.JEST_LITE_DEBUG === '1') {
      fs.writeSync(2, `[jest-lite] suites=${rootSuite.suites.length} tests=${countSuiteTests(rootSuite)}\n`);
      for (const suite of rootSuite.suites) {
        fs.writeSync(2, `[jest-lite] suite "${suite.name}" tests=${countSuiteTests(suite)}\n`);
      }
    }
    const { passed, failed } = await runSuite(rootSuite);
    writeStdout(`\nTests: ${passed} passed, ${failed} failed\n`);
    if (failed > 0) {
      realProcessExit(1);
    }
  } catch (error) {
    writeStderr(`Fatal test runner error: ${error && error.stack ? error.stack : error}\n`);
    realProcessExit(1);
  } finally {
    Module._load = originalModuleLoad;
    jestApi.useRealTimers();
    jestApi.unmockAll();
    process.exit = realProcessExit;
  }
})();
