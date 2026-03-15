'use strict';

const { TerminalUI } = require('../ui/terminal');

describe('TerminalUI', () => {
  let ttyDescriptor;

  function setTTY(value) {
    Object.defineProperty(process.stdout, 'isTTY', {
      configurable: true,
      value,
    });
  }

  beforeAll(() => {
    ttyDescriptor = Object.getOwnPropertyDescriptor(process.stdout, 'isTTY');
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(() => {
    if (ttyDescriptor) {
      Object.defineProperty(process.stdout, 'isTTY', ttyDescriptor);
    }
  });

  test('initializes in plain output mode and renders status line', () => {
    setTTY(false);
    const writeSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const ui = new TerminalUI({ cli: { provider: 'claude' } });
    ui.init();

    expect(writeSpy).toHaveBeenCalledWith(expect.stringContaining('terminal mode initialized'));
    expect(writeSpy).toHaveBeenCalledWith(expect.stringContaining('provider=claude'));
  });

  test('updateStatus reflects retry state fields in plain render', () => {
    setTTY(false);
    const writeSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const ui = new TerminalUI({ cli: { provider: 'claude' } });
    ui.init();
    writeSpy.mockClear();

    ui.updateStatus({
      provider: 'codex',
      state: 'error',
      retries: 2,
      retrying: true,
      nextRetryMs: 2400,
    });

    const output = writeSpy.mock.calls.map((call) => String(call[0])).join('\n');
    expect(output).toContain('provider=codex');
    expect(output).toContain('retrying_in=3s');
    expect(output).toContain('retries=2');
  });

  test('caps message history to maxMessages', () => {
    const ui = new TerminalUI();
    ui.maxMessages = 3;
    ui.initialized = true;

    ui.addMessage('user', 'm1');
    ui.addMessage('user', 'm2');
    ui.addMessage('user', 'm3');
    ui.addMessage('user', 'm4');

    expect(ui.messages).toHaveLength(3);
    expect(ui.messages[0].text).toBe('m2');
  });

  test('showError prints to stderr when not using blessed screen', () => {
    setTTY(false);
    const errorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
    const writeSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const ui = new TerminalUI();
    ui.init();
    ui.showError(new Error('boom'));

    expect(errorSpy).toHaveBeenCalledWith(expect.stringContaining('[FALCON][error] boom'));
    expect(writeSpy).toHaveBeenCalled();
  });

  test('destroy writes close line in plain tty mode', () => {
    setTTY(true);
    const writeSpy = jest.spyOn(process.stdout, 'write').mockImplementation(() => true);

    const ui = new TerminalUI();
    ui.initialized = true;
    ui.destroy();

    expect(writeSpy).toHaveBeenCalledWith('[FALCON] UI closed\n');
    expect(ui.initialized).toBe(false);
  });
});
