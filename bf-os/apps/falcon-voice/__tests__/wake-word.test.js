'use strict';

const { WakeWordDetector } = require('../commands/wake-word');

describe('WakeWordDetector', () => {
  afterEach(() => {
    jest.useRealTimers();
  });

  test('detects wake word with punctuation/accents and emits activation events', () => {
    const detector = new WakeWordDetector();
    const detected = jest.fn();
    const activated = jest.fn();

    detector.on('detected', detected);
    detector.on('activated', activated);

    const matched = detector.check('Olá, Falcon! abra o painel');

    expect(matched).toBe(true);
    expect(detector.isActivated).toBe(true);
    expect(detected).toHaveBeenCalledTimes(1);
    expect(activated).toHaveBeenCalledTimes(1);
    expect(detected.mock.calls[0][0]).toEqual(
      expect.objectContaining({ wakeWord: 'ola falcon' })
    );
    expect(detector.extractCommand('Olá Falcon, abrir dashboard agora')).toBe('abrir dashboard agora');
  });

  test('supports partial checks only when enabled', () => {
    const partialEnabled = new WakeWordDetector({ allow_partial: true });
    const partialDisabled = new WakeWordDetector({ allow_partial: false });

    expect(partialEnabled.checkPartial('ola fal')).toBe(true);
    expect(partialDisabled.checkPartial('ola fal')).toBe(false);
  });

  test('deactivates automatically after activation timeout', () => {
    jest.useFakeTimers();

    const detector = new WakeWordDetector({ activation_timeout: 500 });
    const deactivated = jest.fn();
    detector.on('deactivated', deactivated);

    detector.check('oi falcon');
    expect(detector.isActivated).toBe(true);

    jest.advanceTimersByTime(500);

    expect(detector.isActivated).toBe(false);
    expect(deactivated).toHaveBeenCalledTimes(1);
    expect(deactivated.mock.calls[0][0]).toEqual(
      expect.objectContaining({ reason: 'timeout' })
    );
  });

  test('manages custom wake words without duplicates', () => {
    const detector = new WakeWordDetector();

    expect(detector.addWakeWord('Jarvis')).toBe(true);
    expect(detector.addWakeWord('jarvis')).toBe(true);
    expect(detector.getWakeWords().filter((word) => word === 'jarvis')).toHaveLength(1);
    expect(detector.removeWakeWord('jarvis')).toBe(true);
    expect(detector.removeWakeWord('jarvis')).toBe(false);
  });
});
