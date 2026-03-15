'use strict';

const { EventEmitter } = require('events');
const { VoiceOrchestrator } = require('../orchestrator');

describe('VoiceOrchestrator retry math', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  test('computes jittered delay deterministically', () => {
    jest.spyOn(Math, 'random').mockReturnValue(0.4);

    const ui = { updateStatus: jest.fn() };
    const orchestrator = new VoiceOrchestrator({
      voice: {
        retry: {
          max_retries: 3,
          base_delay_ms: 100,
          max_delay_ms: 1000,
          jitter_ratio: 0.5,
        },
      },
    }, ui);

    orchestrator.running = true;
    orchestrator._handlePipelineError('stt_stream', new Error('boom'), true);

    expect(orchestrator.retryCount).toBe(1);
    const statusCalls = ui.updateStatus.mock.calls.map((call) => call[0]);
    const scheduled = statusCalls.find((payload) => payload && payload.retrying === true);

    expect(scheduled).toEqual(expect.objectContaining({
      retries: 1,
      retrying: true,
      nextRetryMs: 120,
    }));
  });

  test('caps exponential delay at max_delay_ms across retries', async () => {
    jest.spyOn(Math, 'random').mockReturnValue(0);

    const ui = { updateStatus: jest.fn() };
    const orchestrator = new VoiceOrchestrator({
      voice: {
        retry: {
          max_retries: 5,
          base_delay_ms: 400,
          max_delay_ms: 500,
          jitter_ratio: 0,
        },
      },
    }, ui);

    orchestrator.running = true;
    jest.spyOn(orchestrator, '_startAudioPipeline').mockResolvedValue(false);

    orchestrator._handlePipelineError('audio_pipeline', new Error('first'), true);
    let scheduled = ui.updateStatus.mock.calls.map((call) => call[0]).find((payload) => payload && payload.retrying === true);
    expect(scheduled.nextRetryMs).toBe(400);

    await jest.advanceTimersByTimeAsync(400);

    orchestrator._handlePipelineError('audio_pipeline', new Error('second'), true);
    const scheduledCalls = ui.updateStatus.mock.calls
      .map((call) => call[0])
      .filter((payload) => payload && payload.retrying === true);
    scheduled = scheduledCalls[scheduledCalls.length - 1];

    expect(orchestrator.retryCount).toBe(2);
    expect(scheduled.nextRetryMs).toBe(500);
  });

  test('resets retry count after successful pipeline restart', async () => {
    const ui = { updateStatus: jest.fn() };
    const orchestrator = new VoiceOrchestrator({}, ui);

    const stream = new EventEmitter();
    stream.destroy = jest.fn();

    orchestrator.capture = {
      start: jest.fn().mockResolvedValue(undefined),
      pipe: jest.fn(),
      unpipe: jest.fn(),
    };
    orchestrator.stt = {
      createStreamingRecognition: jest.fn().mockResolvedValue(stream),
    };

    orchestrator.retryCount = 2;
    orchestrator.running = true;

    const started = await orchestrator._startAudioPipeline();

    expect(started).toBe(true);
    expect(orchestrator.retryCount).toBe(0);
    expect(ui.updateStatus).toHaveBeenCalledWith(expect.objectContaining({
      retries: 0,
      retrying: false,
      nextRetryMs: null,
    }));
  });
});
