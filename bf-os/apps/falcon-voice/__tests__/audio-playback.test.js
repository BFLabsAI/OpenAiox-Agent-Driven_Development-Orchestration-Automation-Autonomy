'use strict';

const { AudioPlayback } = require('../audio/playback');

describe('AudioPlayback', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('rejects non-buffer input for play()', async () => {
    const playback = new AudioPlayback();
    await expect(playback.play('not-a-buffer')).rejects.toThrow('expects a Buffer');
  });

  test('plays using fallback stream consumer when speaker module is unavailable', async () => {
    const playback = new AudioPlayback();
    playback._loadSpeaker = () => null;

    const onStart = jest.fn();
    const onEnd = jest.fn();
    playback.on('start', onStart);
    playback.on('end', onEnd);

    const promise = playback.play(Buffer.alloc(320));
    await jest.advanceTimersByTimeAsync(20);
    await promise;

    expect(onStart).toHaveBeenCalled();
    expect(onEnd).toHaveBeenCalledWith({ fallback: true });
    expect(playback.isPlaying()).toBe(false);
  });

  test('clamps volume and scales PCM samples', () => {
    const playback = new AudioPlayback();

    playback.setVolume(3);
    expect(playback.volume).toBe(1);
    playback.setVolume(-1);
    expect(playback.volume).toBe(0);

    const buf = Buffer.alloc(2);
    buf.writeInt16LE(10000, 0);
    const scaled = playback._applyVolume(buf, 0.5);
    expect(scaled.readInt16LE(0)).toBe(5000);
  });

  test('interrupt stops active playback and clears queue', () => {
    const playback = new AudioPlayback();
    const reject = jest.fn();

    playback.currentStream = { unpipe: jest.fn(), destroy: jest.fn() };
    playback.currentSpeaker = { end: jest.fn() };
    playback.queueItems.push({ reject });

    const onInterrupted = jest.fn();
    playback.on('interrupted', onInterrupted);

    playback.interrupt();

    expect(onInterrupted).toHaveBeenCalled();
    expect(reject).toHaveBeenCalledWith(expect.any(Error));
    expect(playback.getQueueLength()).toBe(0);
  });
});
