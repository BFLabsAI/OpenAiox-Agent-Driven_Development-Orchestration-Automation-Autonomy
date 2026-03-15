'use strict';

const { EventEmitter } = require('events');
const { AudioCapture } = require('../audio/capture');

describe('AudioCapture', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('uses fallback capture when mic module is unavailable', async () => {
    const capture = new AudioCapture({ sample_rate: 16000, channels: 1, bit_depth: 16, buffer_size: 160 });
    capture._loadMicFactory = () => null;

    const started = jest.fn();
    const onData = jest.fn();
    capture.on('start', started);
    capture.on('data', onData);

    await capture.start();

    expect(started).toHaveBeenCalledWith({ fallback: true });
    await jest.advanceTimersByTimeAsync(60);
    expect(onData).toHaveBeenCalled();

    await capture.stop();
    expect(capture.isCapturing()).toBe(false);
  });

  test('captures and forwards stream data from mic instance', async () => {
    const capture = new AudioCapture({ input_device: 'default' });
    const micStream = new EventEmitter();
    let micOptions = null;

    const micInstance = {
      getAudioStream: () => micStream,
      start: jest.fn(() => micStream.emit('startComplete')),
      stop: jest.fn(() => micStream.emit('stopComplete')),
    };

    capture._loadMicFactory = () => (options) => {
      micOptions = options;
      return micInstance;
    };

    const chunks = [];
    capture.on('data', (chunk) => chunks.push(chunk));

    await capture.start();

    expect(micInstance.start).toHaveBeenCalled();
    expect(micOptions).toEqual(expect.objectContaining({
      rate: '16000',
      channels: '1',
      fileType: 'raw',
    }));

    micStream.emit('data', Buffer.from('a'));
    capture.pause();
    micStream.emit('data', Buffer.from('b'));
    capture.resume();
    micStream.emit('data', Buffer.from('c'));

    expect(Buffer.concat(chunks).toString('utf8')).toBe('ac');

    await capture.stop();
    expect(micInstance.stop).toHaveBeenCalled();
  });

  test('normalizes common microphone error classes', () => {
    const capture = new AudioCapture();

    expect(capture._normalizeMicError(new Error('permission denied')).code).toBe('MIC_PERMISSION_DENIED');
    expect(capture._normalizeMicError(new Error('device busy')).code).toBe('MIC_DEVICE_BUSY');
    expect(capture._normalizeMicError(new Error('not found')).code).toBe('MIC_NOT_FOUND');
    expect(capture._normalizeMicError(new Error('format unsupported')).code).toBe('MIC_FORMAT_ERROR');
  });
});
