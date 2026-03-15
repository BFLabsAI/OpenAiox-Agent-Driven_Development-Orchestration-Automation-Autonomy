'use strict';

const fs = require('fs');
const path = require('path');
const http = require('http');
const url = require('url');
const { WebSocketServer } = require('ws');
const { GeminiLiveProvider } = require('../live/gemini-live-provider');
const { createSTTProvider, createTTSProvider } = require('../providers/speech-factory');
const { ClaudeBridge } = require('../providers/claude-bridge');
const { CodexBridge } = require('../providers/codex-bridge');
const { loadConfig } = require('../config/loader');

try {
  require('dotenv').config({
    path: path.join(__dirname, '..', '.env'),
    override: true,
  });
} catch (_error) {
  // Optional dependency in monorepo context.
}

const PUBLIC_DIR = path.join(__dirname, 'public');

function json(res, statusCode, body) {
  res.writeHead(statusCode, { 'content-type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

function serveStatic(req, res) {
  const parsed = url.parse(req.url);
  const pathname = parsed.pathname === '/' ? '/index.html' : parsed.pathname;
  const safePath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
  const filePath = path.join(PUBLIC_DIR, safePath);

  if (!filePath.startsWith(PUBLIC_DIR)) {
    res.writeHead(403);
    res.end('forbidden');
    return;
  }

  fs.readFile(filePath, (error, data) => {
    if (error) {
      res.writeHead(404);
      res.end('not found');
      return;
    }

    let contentType = 'text/plain; charset=utf-8';
    if (filePath.endsWith('.html')) contentType = 'text/html; charset=utf-8';
    if (filePath.endsWith('.css')) contentType = 'text/css; charset=utf-8';
    if (filePath.endsWith('.js')) contentType = 'application/javascript; charset=utf-8';

    res.writeHead(200, { 'content-type': contentType });
    res.end(data);
  });
}

async function startServer(options = {}) {
  const config = await loadConfig();
  const voice = config.voice || {};
  const live = { ...(voice.live || {}) };

  const port = Number(options.port || process.env.FALCON_WEB_PORT || 8789);
  const host = String(options.host || process.env.FALCON_WEB_HOST || '127.0.0.1');

  const server = http.createServer((req, res) => {
    const parsed = url.parse(req.url);
    if (parsed.pathname === '/health') {
      json(res, 200, {
        ok: true,
        service: 'falcon-web',
        liveMode: Boolean(live.enabled === true),
        liveModel: live.model || null,
        sttProvider: (voice.stt && voice.stt.provider) || null,
        ttsProvider: (voice.tts && voice.tts.provider) || null,
      });
      return;
    }
    serveStatic(req, res);
  });

  const wss = new WebSocketServer({ server, path: '/live' });
  wss.on('connection', (ws) => {
    const useLive = Boolean(live.enabled === true);

    const send = (payload) => {
      if (ws.readyState === ws.OPEN) {
        ws.send(JSON.stringify(payload));
      }
    };

    if (useLive) {
      const provider = new GeminiLiveProvider(live, { env: process.env });
      provider.on('ready', () => send({ type: 'ready' }));
      provider.on('error', (error) => send({
        type: 'error',
        error: {
          code: error.code || 'LIVE_ERROR',
          message: error.message || String(error),
        },
      }));
      provider.on('closed', (entry) => send({
        type: 'closed',
        code: entry && entry.code ? entry.code : null,
        reason: entry && entry.reason ? entry.reason : '',
      }));
      provider.on('inputTranscription', (entry) => send({ type: 'input_transcript', entry }));
      provider.on('outputTranscription', (entry) => send({ type: 'output_transcript', entry }));
      provider.on('audio', (payload) => send({
        type: 'audio',
        mimeType: payload.mimeType || 'audio/pcm',
        data: payload.chunk.toString('base64'),
      }));
      provider.on('text', (text) => send({ type: 'text', text }));
      provider.on('interrupted', () => send({ type: 'interrupted' }));
      provider.on('turnComplete', () => send({ type: 'turn_complete' }));

      provider.connect()
        .then(() => send({ type: 'connected', model: live.model }))
        .catch((error) => {
          send({
            type: 'error',
            error: {
              code: error.code || 'CONNECT_FAILED',
              message: error.message || String(error),
            },
          });
        });

      ws.on('message', (raw) => {
        let msg;
        try {
          msg = JSON.parse(String(raw || ''));
        } catch (_error) {
          return;
        }

        if (msg.type === 'audio' && msg.data) {
          try {
            const chunk = Buffer.from(String(msg.data), 'base64');
            provider.sendAudioChunk(chunk);
          } catch (_error) {
            // Ignore malformed payload.
          }
          return;
        }

        if (msg.type === 'text') {
          provider.sendText(msg.text || '', { turnComplete: msg.turnComplete !== false });
        }
      });

      ws.on('close', () => {
        provider.close().catch(() => {});
      });
      return;
    }

    const stt = createSTTProvider(voice.stt || {}, { env: process.env });
    const tts = createTTSProvider(voice.tts || {}, { env: process.env });
    const claude = new ClaudeBridge((config.providers && config.providers.claude) || {});
    const codex = new CodexBridge((config.providers && config.providers.codex) || {});
    const preferredProvider = String((config.cli && config.cli.provider) || 'claude').toLowerCase() === 'codex'
      ? 'codex'
      : 'claude';
    let handlingTurn = Promise.resolve();
    let sttStream = null;

    const llmTimeoutMs = 10000;
    const withTimeout = (promise, timeoutMs, timeoutMessage) => new Promise((resolve) => {
      const timer = setTimeout(() => resolve({ timeout: true, content: timeoutMessage }), timeoutMs);
      Promise.resolve(promise)
        .then((value) => {
          clearTimeout(timer);
          resolve(value);
        })
        .catch(() => {
          clearTimeout(timer);
          resolve(null);
        });
    });

    const runLLM = async (prompt) => {
      const query = String(prompt || '').trim();
      if (!query) {
        return '';
      }
      const first = preferredProvider === 'codex' ? codex : claude;
      const second = preferredProvider === 'codex' ? claude : codex;
      const firstRes = await withTimeout(
        first.execute(query, { timeout: llmTimeoutMs }),
        llmTimeoutMs + 500,
        'Tempo limite no provider de IA.'
      );
      if (firstRes && firstRes.success && firstRes.content) {
        return firstRes.content.trim();
      }
      if (firstRes && firstRes.timeout) {
        return String(firstRes.content || 'Tempo limite no provider de IA.');
      }
      const secondRes = await withTimeout(
        second.execute(query, { timeout: llmTimeoutMs }),
        llmTimeoutMs + 500,
        'Tempo limite no provider de IA.'
      );
      if (secondRes && secondRes.success && secondRes.content) {
        return secondRes.content.trim();
      }
      if (secondRes && secondRes.timeout) {
        return String(secondRes.content || 'Tempo limite no provider de IA.');
      }
      return 'Não consegui gerar resposta agora.';
    };

    const handleTurn = async (transcript) => {
      const text = String(transcript || '').trim();
      if (!text) {
        return;
      }
      send({ type: 'input_transcript', entry: { text, isFinal: true } });
      const response = await runLLM(text);
      send({ type: 'text', text: response });
      const audio = await tts.synthesize(response);
      if (audio && audio.length > 0) {
        const mimeType = typeof tts.getOutputMimeType === 'function'
          ? tts.getOutputMimeType()
          : 'audio/pcm;rate=16000';
        send({ type: 'audio', mimeType, data: audio.toString('base64') });
      }
      send({ type: 'turn_complete' });
    };

    Promise.all([stt.initialize(), tts.initialize(), claude.initialize(), codex.initialize()])
      .then(async () => {
        sttStream = await stt.createStreamingRecognition();
        sttStream.on('data', (data) => {
          const result = data && data.results && data.results[0];
          const alt = result && result.alternatives && result.alternatives[0];
          if (!alt || !result || !result.isFinal) return;
          handlingTurn = handlingTurn
            .then(() => handleTurn(alt.transcript))
            .catch((error) => {
              send({ type: 'error', error: { code: error.code || 'LOCAL_TURN_FAILED', message: error.message || String(error) } });
            });
        });
        sttStream.on('error', (error) => {
          send({ type: 'error', error: { code: error.code || 'LOCAL_STT_STREAM_ERROR', message: error.message || String(error) } });
        });
        send({ type: 'ready' });
        send({ type: 'connected', model: `${voice.stt && voice.stt.provider || 'local_whisper'} + ${voice.tts && voice.tts.provider || 'mlx_audio_kokoro'}` });
      })
      .catch((error) => {
        send({ type: 'error', error: { code: error.code || 'LOCAL_INIT_FAILED', message: error.message || String(error) } });
      });

    ws.on('message', (raw) => {
      let msg;
      try {
        msg = JSON.parse(String(raw || ''));
      } catch (_error) {
        return;
      }

      if (msg.type === 'audio' && msg.data && sttStream && typeof sttStream.write === 'function') {
        try {
          sttStream.write(Buffer.from(String(msg.data), 'base64'));
        } catch (_error) {
          // Ignore malformed audio payload.
        }
        return;
      }

      if (msg.type === 'text') {
        handlingTurn = handlingTurn
          .then(() => handleTurn(msg.text || ''))
          .catch((error) => {
            send({ type: 'error', error: { code: error.code || 'LOCAL_TEXT_TURN_FAILED', message: error.message || String(error) } });
          });
      }
    });

    ws.on('close', () => {
      Promise.resolve()
        .then(() => stt.close())
        .then(() => tts.close())
        .catch(() => {});
      if (sttStream && typeof sttStream.destroy === 'function') {
        sttStream.destroy();
      }
    });
  });

  await new Promise((resolve) => server.listen(port, host, resolve));
  process.stdout.write(`[falcon-web] listening on http://${host}:${port}\n`);

  const shutdown = async () => {
    await new Promise((resolve) => wss.close(resolve));
    await new Promise((resolve) => server.close(resolve));
  };

  return { server, wss, shutdown, host, port };
}

if (require.main === module) {
  startServer().catch((error) => {
    process.stderr.write(`[falcon-web] failed: ${error.message}\n`);
    process.exit(1);
  });
}

module.exports = {
  startServer,
};
