'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');
const { Duplex } = require('stream');

const { GoogleSTTProvider } = require('../stt/google-provider');

describe('GoogleSTTProvider', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('enters mock mode when speech SDK is unavailable', async () => {
    const provider = new GoogleSTTProvider();
    provider._loadSpeechClient = () => null;

    await provider.initialize();
    const stream = await provider.createStreamingRecognition();

    expect(provider.mockMode).toBe(true);
    expect(stream).toBeInstanceOf(Duplex);
  });

  test('creates streaming recognition request with expected config', async () => {
    const streamingRecognize = jest.fn().mockReturnValue({ id: 'stream' });
    const client = { streamingRecognize, close: jest.fn() };

    const provider = new GoogleSTTProvider({
      language: 'en-US',
      sample_rate: 8000,
      model: 'chirp_2',
      streaming_config: { interim_results: false, single_utterance: true },
    });
    provider._loadSpeechClient = () => ({
      SpeechClient: function SpeechClient() {
        return client;
      },
    });

    await provider.initialize();
    const stream = await provider.createStreamingRecognition();

    expect(stream).toEqual({ id: 'stream' });
    expect(streamingRecognize).toHaveBeenCalledWith(expect.objectContaining({
      config: expect.objectContaining({
        languageCode: 'en-US',
        sampleRateHertz: 8000,
      }),
      interimResults: false,
      singleUtterance: true,
    }));
  });

  test('transcribes file and computes average confidence', async () => {
    const recognize = jest.fn().mockResolvedValue([{
      results: [
        { alternatives: [{ transcript: 'ola', confidence: 0.8 }] },
        { alternatives: [{ transcript: 'mundo', confidence: 0.6 }] },
      ],
    }]);
    const client = { recognize, close: jest.fn() };

    const provider = new GoogleSTTProvider();
    provider._loadSpeechClient = () => ({
      SpeechClient: function SpeechClient() {
        return client;
      },
    });

    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-stt-'));
    const wavPath = path.join(dir, 'sample.raw');
    fs.writeFileSync(wavPath, Buffer.from([1, 2, 3, 4]));

    try {
      await provider.initialize();
      const result = await provider.transcribeFile(wavPath);

      expect(result.transcript).toBe('ola mundo');
      expect(result.confidence).toBeCloseTo(0.7, 5);
      expect(recognize).toHaveBeenCalled();
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
