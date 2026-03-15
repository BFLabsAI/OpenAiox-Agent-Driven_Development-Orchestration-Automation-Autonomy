'use strict';

const { VoiceOrchestrator, STATES } = require('../orchestrator');

describe('VoiceOrchestrator regression', () => {
  beforeEach(() => {
    jest.useFakeTimers();
    jest.spyOn(Math, 'random').mockReturnValue(0);
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('retries audio pipeline with backoff and returns to listening state', async () => {
    const ui = {
      setState: jest.fn(),
      updateStatus: jest.fn(),
      showError: jest.fn(),
    };
    const orchestrator = new VoiceOrchestrator({
      voice: {
        retry: {
          max_retries: 2,
          base_delay_ms: 100,
          max_delay_ms: 100,
          jitter_ratio: 0,
        },
      },
    }, ui);

    orchestrator.running = true;
    const restartSpy = jest.spyOn(orchestrator, '_startAudioPipeline').mockResolvedValue(true);

    orchestrator._handlePipelineError('stt_stream', new Error('stream exploded'), true);

    expect(orchestrator.state).toBe(STATES.ERROR);
    expect(orchestrator.retryCount).toBe(1);
    expect(ui.updateStatus).toHaveBeenCalledWith(expect.objectContaining({
      retries: 1,
      retrying: true,
      nextRetryMs: 100,
    }));

    await jest.advanceTimersByTimeAsync(100);

    expect(restartSpy).toHaveBeenCalledTimes(1);
    expect(orchestrator.state).toBe(STATES.LISTENING);
    expect(ui.updateStatus).toHaveBeenCalledWith(expect.objectContaining({
      retrying: false,
      nextRetryMs: null,
    }));
  });

  test('does not schedule duplicate retry while timer is active', () => {
    const orchestrator = new VoiceOrchestrator({
      voice: {
        retry: {
          max_retries: 3,
          base_delay_ms: 250,
          jitter_ratio: 0,
        },
      },
    });

    orchestrator.running = true;
    orchestrator._handlePipelineError('audio_pipeline', new Error('first'), true);
    orchestrator._handlePipelineError('audio_pipeline', new Error('second'), true);

    expect(orchestrator.retryCount).toBe(1);
    expect(orchestrator.retryTimer).toBeTruthy();
  });

  test('stops retrying after max retries', () => {
    const orchestrator = new VoiceOrchestrator({
      voice: {
        retry: {
          max_retries: 1,
          base_delay_ms: 50,
          jitter_ratio: 0,
        },
      },
    });

    orchestrator.running = true;
    orchestrator.retryCount = 1;

    orchestrator._handlePipelineError('audio_pipeline', new Error('still failing'), true);

    expect(orchestrator.retryTimer).toBeNull();
  });

  test('emits stateChange events and updates UI state', () => {
    const ui = { setState: jest.fn() };
    const orchestrator = new VoiceOrchestrator({}, ui);
    const onStateChange = jest.fn();
    orchestrator.on('stateChange', onStateChange);

    orchestrator._setState(STATES.LISTENING);

    expect(onStateChange).toHaveBeenCalledWith(STATES.IDLE, STATES.LISTENING);
    expect(ui.setState).toHaveBeenCalledWith(STATES.LISTENING);
  });
});
