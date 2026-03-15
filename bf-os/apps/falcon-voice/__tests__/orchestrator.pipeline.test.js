'use strict';

const { WakeWordDetector } = require('../commands/wake-word');
const { VoiceOrchestrator } = require('../orchestrator');

describe('VoiceOrchestrator integration smoke pipeline', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('flows wake-word -> routing -> provider failure -> agent fallback', async () => {
    const ui = {
      addMessage: jest.fn(),
      setState: jest.fn(),
      updateStatus: jest.fn(),
    };
    const orchestrator = new VoiceOrchestrator({}, ui);

    orchestrator.running = true;
    orchestrator.wakeWord = new WakeWordDetector({ wake_word: 'falcon', wake_word_variations: ['falcon'] });
    orchestrator.router = {
      route: jest.fn().mockReturnValue({
        type: 'ai_query',
        action: 'ask_ai',
      }),
    };
    orchestrator.claudeBridge = {
      execute: jest.fn().mockResolvedValue({ success: false, content: '' }),
    };
    orchestrator.codexBridge = {
      execute: jest.fn().mockResolvedValue({ success: true, content: 'unused' }),
    };
    orchestrator.agent = {
      invoke: jest.fn().mockResolvedValue({ content: 'Fallback agent answer' }),
    };

    const response = await orchestrator.processTranscript('Falcon summarize build status');

    expect(orchestrator.router.route).toHaveBeenCalledWith('summarize build status');
    expect(orchestrator.claudeBridge.execute).toHaveBeenCalledWith('summarize build status');
    expect(orchestrator.agent.invoke).toHaveBeenCalledWith('summarize build status');
    expect(response).toBe('Fallback agent answer');
  });

  test('uses provider answer directly when current provider succeeds', async () => {
    const orchestrator = new VoiceOrchestrator({});

    orchestrator.running = true;
    orchestrator.wakeWord = new WakeWordDetector({ wake_word: 'falcon', wake_word_variations: ['falcon'] });
    orchestrator.router = {
      route: jest.fn().mockReturnValue({
        type: 'ai_query',
        action: 'ask_ai',
      }),
    };
    orchestrator.claudeBridge = {
      execute: jest.fn().mockResolvedValue({ success: true, content: 'Provider answer' }),
    };
    orchestrator.codexBridge = {
      execute: jest.fn().mockResolvedValue({ success: false }),
    };
    orchestrator.agent = {
      invoke: jest.fn().mockResolvedValue({ content: 'Should not be used' }),
    };

    const response = await orchestrator.processTranscript('falcon what changed today');

    expect(response).toBe('Provider answer');
    expect(orchestrator.agent.invoke.mock.calls.length).toBe(0);
  });
});
