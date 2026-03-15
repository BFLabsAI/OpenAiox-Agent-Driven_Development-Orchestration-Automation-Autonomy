'use strict';

function createMockReq(pathname) {
  return { url: pathname };
}

function createMockRes() {
  let resolved = false;
  let resolveDone;
  const done = new Promise((resolve) => {
    resolveDone = resolve;
  });

  const res = {
    statusCode: null,
    headers: null,
    body: null,
    writeHead(statusCode, headers) {
      res.statusCode = statusCode;
      res.headers = headers || {};
    },
    end(payload) {
      res.body = payload;
      if (!resolved) {
        resolved = true;
        resolveDone();
      }
    },
  };

  return { res, done };
}

function decodeBody(body) {
  if (typeof body === 'string') {
    return body;
  }
  if (Buffer.isBuffer(body)) {
    return body.toString('utf8');
  }
  return String(body || '');
}

describe('web server', () => {
  function mockWsModule() {
    class MockWebSocketServer {
      on() {
        return this;
      }

      close(callback) {
        if (typeof callback === 'function') {
          callback();
        }
      }
    }

    return { WebSocketServer: MockWebSocketServer };
  }

  function loadServerWithMocks(loadConfigResult) {
    const loadConfig = jest.fn().mockResolvedValue(loadConfigResult);
    const createServer = jest.fn((handler) => {
      return {
        _handler: handler,
        listen(port, host, callback) {
          this._listenArgs = { port, host };
          if (typeof callback === 'function') {
            callback();
          }
        },
        close(callback) {
          if (typeof callback === 'function') {
            callback();
          }
        },
      };
    });

    let startServer;
    jest.isolateModules(() => {
      jest.doMock('../config/loader', () => ({ loadConfig }));
      jest.doMock('ws', mockWsModule);
      jest.doMock('http', () => ({ createServer }));
      ({ startServer } = require('../web/server'));
    });

    return { startServer, loadConfig, createServer };
  }

  afterEach(() => {
    jest.resetModules();
    jest.restoreAllMocks();
  });

  test('serves /health with expected live model from config', async () => {
    const { startServer, createServer } = loadServerWithMocks({
      voice: { live: { model: 'gemini-test-live-model' } },
    });
    const app = await startServer({ host: '127.0.0.1', port: '0' });

    const server = createServer.mock.results[0].value;
    const req = createMockReq('/health');
    const { res, done } = createMockRes();
    server._handler(req, res);
    await done;

    const payload = JSON.parse(decodeBody(res.body));
    expect(server._listenArgs).toEqual({ port: 0, host: '127.0.0.1' });
    expect(res.statusCode).toBe(200);
    expect(res.headers['content-type']).toContain('application/json');
    expect(payload).toMatchObject({
      ok: true,
      service: 'falcon-web',
      liveModel: 'gemini-test-live-model',
    });

    await app.shutdown();
  });

  test('serves index html and static javascript assets', async () => {
    const { startServer, createServer } = loadServerWithMocks({ voice: { live: {} } });
    const app = await startServer({ host: '127.0.0.1', port: '0' });
    const server = createServer.mock.results[0].value;

    const html = createMockRes();
    server._handler(createMockReq('/'), html.res);
    await html.done;

    const js = createMockRes();
    server._handler(createMockReq('/app.js'), js.res);
    await js.done;

    expect(html.res.statusCode).toBe(200);
    expect(html.res.headers['content-type']).toContain('text/html');
    expect(decodeBody(html.res.body)).toContain('FALCON JARVIS Live');

    expect(js.res.statusCode).toBe(200);
    expect(js.res.headers['content-type']).toContain('application/javascript');
    expect(decodeBody(js.res.body)).toContain('new WebSocket');

    await app.shutdown();
  });

  test('returns not found for path traversal attempt', async () => {
    const { startServer, createServer } = loadServerWithMocks({ voice: { live: {} } });
    const app = await startServer({ host: '127.0.0.1', port: '0' });
    const server = createServer.mock.results[0].value;

    const traversal = createMockRes();
    server._handler(createMockReq('/etc/passwd'), traversal.res);
    await traversal.done;

    expect(traversal.res.statusCode).toBe(404);
    expect(decodeBody(traversal.res.body)).toBe('not found');

    await app.shutdown();
  });
});
