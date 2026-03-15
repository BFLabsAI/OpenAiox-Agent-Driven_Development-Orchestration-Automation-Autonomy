'use strict';

const { GoogleTTSProvider } = require('../tts/google-provider');

describe('GoogleTTSProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('returns empty buffer for empty text input', async () => {
    const provider = new GoogleTTSProvider();
    provider._loadTTSClient = () => null;

    const out = await provider.synthesize('   ');

    expect(Buffer.isBuffer(out)).toBe(true);
    expect(out.length).toBe(0);
  });

  test('caches synthesized text output', async () => {
    const synthesizeSpeech = jest.fn().mockResolvedValue([{ audioContent: Buffer.from('abc') }]);
    const client = { synthesizeSpeech, close: jest.fn() };

    const provider = new GoogleTTSProvider();
    provider._loadTTSClient = () => ({
      TextToSpeechClient: function TextToSpeechClient() {
        return client;
      },
    });

    const first = await provider.synthesize('hello world');
    const second = await provider.synthesize('hello world');

    expect(first.equals(second)).toBe(true);
    expect(synthesizeSpeech).toHaveBeenCalledTimes(1);
  });

  test('chunks long text into multiple synth requests', async () => {
    const synthesizeSpeech = jest.fn().mockImplementation(async (request) => {
      const text = request && request.input && request.input.text ? request.input.text : '';
      return [{ audioContent: Buffer.from(text.slice(0, 1) || 'x') }];
    });
    const client = { synthesizeSpeech, close: jest.fn() };

    const provider = new GoogleTTSProvider();
    provider._loadTTSClient = () => ({
      TextToSpeechClient: function TextToSpeechClient() {
        return client;
      },
    });

    const longText = `prefix ${'word '.repeat(1400)}`;
    const out = await provider.synthesize(longText);

    expect(synthesizeSpeech.mock.calls.length).toBeGreaterThan(1);
    expect(out.length).toBe(synthesizeSpeech.mock.calls.length);
  });

  test('wraps SSML payload with speak tags when needed', async () => {
    const synthesizeSpeech = jest.fn().mockResolvedValue([{ audioContent: Buffer.from('z') }]);
    const client = { synthesizeSpeech, close: jest.fn() };

    const provider = new GoogleTTSProvider();
    provider._loadTTSClient = () => ({
      TextToSpeechClient: function TextToSpeechClient() {
        return client;
      },
    });

    await provider.synthesizeSSML('hello ssml');

    expect(synthesizeSpeech).toHaveBeenCalledWith(expect.objectContaining({
      input: { ssml: '<speak>hello ssml</speak>' },
    }));
  });
});
