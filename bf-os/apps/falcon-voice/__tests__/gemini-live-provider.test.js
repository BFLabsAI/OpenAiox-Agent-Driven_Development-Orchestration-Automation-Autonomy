'use strict';

const { EventEmitter } = require('events');
const { GeminiLiveProvider } = require('../live/gemini-live-provider');

class FakeSocket extends EventEmitter {
  constructor() {
    super();
    this.readyState = 0;
    this.sent = [];
  }

  send(payload) {
    this.sent.push(payload);
  }

  close() {
    this.readyState = 3;
    this.emit('close');
  }
}

describe('GeminiLiveProvider', () => {
  test('connect sends setup with expected model and response modalities', async () => {
    const socket = new FakeSocket();
    const WebSocket = function MockWebSocket(_url, _options) {
      process.nextTick(() => {
        socket.readyState = 1;
        socket.emit('open');
      });
      return socket;
    };

    const provider = new GeminiLiveProvider({
      enabled: true,
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      response_modalities: ['AUDIO'],
    }, {
      env: { GEMINI_API_KEY: 'abc' },
      WebSocket,
    });

    await provider.connect();
    expect(socket.sent).toHaveLength(1);
    const payload = JSON.parse(socket.sent[0]);
    expect(payload.setup.model).toBe('models/gemini-2.5-flash-native-audio-preview-12-2025');
    expect(payload.setup.generationConfig.responseModalities).toEqual(['AUDIO']);
  });

  test('sendAudioChunk emits realtimeInput with base64 audio chunk', async () => {
    const socket = new FakeSocket();
    const WebSocket = function MockWebSocket(_url, _options) {
      process.nextTick(() => {
        socket.readyState = 1;
        socket.emit('open');
      });
      return socket;
    };

    const provider = new GeminiLiveProvider({}, {
      env: { GEMINI_API_KEY: 'abc' },
      WebSocket,
    });

    await provider.connect();
    socket.emit('message', JSON.stringify({ setupComplete: true }));
    socket.sent = [];
    const ok = provider.sendAudioChunk(Buffer.from('abc'));
    expect(ok).toBe(true);

    const payload = JSON.parse(socket.sent[0]);
    expect(payload.realtimeInput.audio.data).toBe(Buffer.from('abc').toString('base64'));
    expect(payload.realtimeInput.audio.mimeType).toContain('audio/pcm');
  });

  test('parses incoming transcriptions and audio chunks', async () => {
    const socket = new FakeSocket();
    const WebSocket = function MockWebSocket(_url, _options) {
      process.nextTick(() => {
        socket.readyState = 1;
        socket.emit('open');
      });
      return socket;
    };

    const provider = new GeminiLiveProvider({}, {
      env: { GEMINI_API_KEY: 'abc' },
      WebSocket,
    });

    const inputSpy = jest.fn();
    const outputSpy = jest.fn();
    const audioSpy = jest.fn();
    provider.on('inputTranscription', inputSpy);
    provider.on('outputTranscription', outputSpy);
    provider.on('audio', audioSpy);

    await provider.connect();

    const incoming = {
      serverContent: {
        inputTranscription: { text: 'oi', isFinal: true },
        outputTranscription: { text: 'olá', isFinal: true },
        modelTurn: {
          parts: [{
            inlineData: {
              mimeType: 'audio/pcm',
              data: Buffer.from('zz').toString('base64'),
            },
          }],
        },
      },
    };
    socket.emit('message', JSON.stringify(incoming));

    expect(inputSpy).toHaveBeenCalledWith(expect.objectContaining({ text: 'oi', isFinal: true }));
    expect(outputSpy).toHaveBeenCalledWith(expect.objectContaining({ text: 'olá', isFinal: true }));
    expect(audioSpy).toHaveBeenCalled();
  });
});
