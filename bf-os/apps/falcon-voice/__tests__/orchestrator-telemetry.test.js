'use strict';

const { VoiceOrchestrator } = require('../orchestrator');

describe('VoiceOrchestrator telemetry contract', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('getTelemetry returns stable bucket shape with computed averages', () => {
    const orchestrator = new VoiceOrchestrator({});

    orchestrator._recordLatency('stt', 40);
    orchestrator._recordLatency('stt', 20);
    orchestrator._recordLatency('tts', 33);
    orchestrator._recordLatency('providerSwitch', 10);
    orchestrator._recordLatency('providerSwitch', 20);
    orchestrator._recordLatency('providerSwitch', 30);

    const summary = orchestrator.getTelemetry();

    expect(summary.stt).toEqual(expect.objectContaining({
      finalTranscripts: 0,
      errors: 0,
      latencySamples: 2,
      latencyTotalMs: 60,
      avgLatencyMs: 30,
    }));
    expect(summary.tts).toEqual(expect.objectContaining({
      requests: 0,
      errors: 0,
      latencySamples: 1,
      latencyTotalMs: 33,
      avgLatencyMs: 33,
    }));
    expect(summary.providerSwitch).toEqual(expect.objectContaining({
      attempts: 0,
      successes: 0,
      errors: 0,
      latencySamples: 3,
      latencyTotalMs: 60,
      avgLatencyMs: 20,
    }));

    summary.stt.errors = 999;
    expect(orchestrator.telemetry.stt.errors).toBe(0);
  });

  test('tracks provider switch attempts/successes/errors through executeCommand', async () => {
    const orchestrator = new VoiceOrchestrator({});
    orchestrator.switcher = { switch: jest.fn() };

    orchestrator.switcher.switch.mockResolvedValueOnce({ success: true });
    orchestrator.switcher.switch.mockResolvedValueOnce({ success: false, error: new Error('switch failed') });

    const ok = await orchestrator.executeCommand({
      type: 'switch_provider',
      action: 'switch_codex',
      params: { provider: 'codex' },
    });
    const fail = await orchestrator.executeCommand({
      type: 'switch_provider',
      action: 'switch_claude',
      params: { provider: 'claude' },
    });

    expect(ok).toContain('Mudando para codex');
    expect(fail).toContain('Falha ao mudar provider para claude');

    const telemetry = orchestrator.getTelemetry();
    expect(telemetry.providerSwitch.attempts).toBe(2);
    expect(telemetry.providerSwitch.successes).toBe(1);
    expect(telemetry.providerSwitch.errors).toBe(1);
    expect(telemetry.providerSwitch.latencySamples).toBe(2);
  });

  test('increments STT/TTS error counters by pipeline source mapping', () => {
    const orchestrator = new VoiceOrchestrator({});

    orchestrator._handlePipelineError('stt_stream', new Error('stt fail'), false);
    orchestrator._handlePipelineError('process_transcript', new Error('stt transcript fail'), false);
    orchestrator._handlePipelineError('audio_playback', new Error('playback fail'), false);
    orchestrator._handlePipelineError('tts_request', new Error('tts fail'), false);

    const telemetry = orchestrator.getTelemetry();
    expect(telemetry.stt.errors).toBe(2);
    expect(telemetry.tts.errors).toBe(2);
  });
});
