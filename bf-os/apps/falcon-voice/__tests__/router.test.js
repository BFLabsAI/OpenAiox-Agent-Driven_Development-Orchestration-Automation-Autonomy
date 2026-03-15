'use strict';

const { CommandRouter } = require('../commands/router');

const REGISTRY = {
  switch_codex: {
    patterns: ['switch to codex', 'codex mode'],
    category: 'provider',
    params: { provider: 'codex' },
  },
  help: {
    patterns: ['show commands', 'help me'],
    category: 'system',
  },
  ask_ai: {
    patterns: ['*'],
    category: 'ai',
  },
};

describe('CommandRouter', () => {
  test('routes provider switch commands after stripping wake word', () => {
    const router = new CommandRouter(
      { voice: { wake_word_variations: ['jarvis'], wake_word: 'jarvis' } },
      REGISTRY
    );

    const result = router.route('Jarvis, switch to codex now');

    expect(result).toEqual(
      expect.objectContaining({
        type: 'switch_provider',
        action: 'switch_codex',
      })
    );
    expect(result.params).toEqual({ provider: 'codex' });
    expect(result.confidence).toBeGreaterThanOrEqual(0.55);
  });

  test('falls back to AI query for unmatched input', () => {
    const router = new CommandRouter({}, REGISTRY);

    const result = router.route('explain quantum entanglement in simple terms');

    expect(result).toEqual(
      expect.objectContaining({
        type: 'ai_query',
        action: 'ask_ai',
      })
    );
    expect(result.confidence).toBeGreaterThanOrEqual(0.35);
  });

  test('supports command lifecycle methods', () => {
    const router = new CommandRouter({}, {});

    router.addCommand('status', ['project status'], {
      category: 'system',
      description: 'Show current status',
      params: { detail: 'short' },
    });

    const listed = router.listCommands();
    expect(listed).toHaveLength(1);
    expect(listed[0]).toEqual(expect.objectContaining({ id: 'status' }));

    const removed = router.removeCommand('status');
    expect(removed).toBe(true);
    expect(router.listCommands()).toHaveLength(0);
  });

  test('reduces confidence when top and second matches are too close', () => {
    const router = new CommandRouter({}, {
      open_logs: { patterns: ['open logs'], category: 'system' },
      open_docs: { patterns: ['open docs'], category: 'system' },
    });

    const result = router.route('open log');

    expect(result.action).toBe('open_logs');
    expect(result.confidence).toBeLessThan(0.75);
  });
});
