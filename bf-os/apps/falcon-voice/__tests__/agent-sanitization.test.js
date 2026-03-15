'use strict';

const { FalconAgent } = require('../agent/executor');

describe('FalconAgent _sanitizeInput regression coverage', () => {
  test('redacts sensitive values when sanitization is enabled', () => {
    const agent = new FalconAgent({}, []);

    const result = agent._sanitizeInput(
      '  Email foo@example.com Bearer abcDEF123456 token ghp_Abcdefghi card 4111 1111 1111 1111  '
    );

    expect(result.wasRedacted).toBe(true);
    expect(result.text).toContain('[REDACTED_EMAIL]');
    expect(result.text).toContain('[REDACTED_TOKEN]');
    expect(result.text).toContain('[REDACTED_KEY]');
    expect(result.text).toContain('[REDACTED_NUMBER]');
    expect(result.text.indexOf('foo@example.com')).toBe(-1);
    expect(result.redactions).toEqual([
      { rule: 'email', count: 1 },
      { rule: 'bearer', count: 1 },
      { rule: 'secret_like', count: 1 },
      { rule: 'card_like', count: 1 },
    ]);
  });

  test('returns trimmed raw text when sanitization is disabled', () => {
    const agent = new FalconAgent({
      transcript_sanitization: { enabled: false },
    }, []);

    const raw = '  foo@example.com Bearer abcDEF123456  ';
    const result = agent._sanitizeInput(raw);

    expect(result.wasRedacted).toBe(false);
    expect(result.redactions).toEqual([]);
    expect(result.text).toBe('foo@example.com Bearer abcDEF123456');
  });

  test('respects explicit enabled=true configuration', () => {
    const agent = new FalconAgent({
      transcript_sanitization: { enabled: true },
    }, []);

    const result = agent._sanitizeInput('contact: bar@example.com');

    expect(result.wasRedacted).toBe(true);
    expect(result.text).toBe('contact: [REDACTED_EMAIL]');
  });

  test('invoke stores redacted user memory metadata when enabled', async () => {
    const agent = new FalconAgent({}, []);

    await agent.invoke('my email is baz@example.com');

    const messages = agent.getMemory().getMessages();
    expect(messages[0].role).toBe('user');
    expect(messages[0].content).toContain('[REDACTED_EMAIL]');
    expect(messages[0].meta.redacted).toBe(true);
    expect(messages[0].meta.redactions).toEqual([{ rule: 'email', count: 1 }]);
  });

  test('invoke stores raw user memory metadata when disabled', async () => {
    const agent = new FalconAgent({
      transcript_sanitization: { enabled: false },
    }, []);

    await agent.invoke('my email is qux@example.com');

    const messages = agent.getMemory().getMessages();
    expect(messages[0].role).toBe('user');
    expect(messages[0].content).toContain('qux@example.com');
    expect(messages[0].meta.redacted).toBe(false);
    expect(messages[0].meta.redactions).toEqual([]);
  });
});
