'use strict';

let execFile;
let VoiceOrchestrator;

function loadOrchestrator() {
  jest.resetModules();
  jest.doMock('child_process', () => ({ execFile: jest.fn() }));
  ({ execFile } = require('child_process'));
  ({ VoiceOrchestrator } = require('../orchestrator'));
}

describe('VoiceOrchestrator command guard for voice-triggered AIOX commands', () => {
  beforeEach(() => {
    loadOrchestrator();
  });

  afterEach(() => {
    jest.restoreAllMocks();
    if (execFile && typeof execFile.mockReset === 'function') {
      execFile.mockReset();
    }
  });

  test('denies commands that are not in allowlist', async () => {
    const orchestrator = new VoiceOrchestrator({
      voice: {
        agent: {
          command_guard: {
            allowlist: {
              aiox: ['workers list'],
            },
          },
        },
      },
    });

    const output = await orchestrator._runAiosCommand('qa run', { confirmed: true });

    expect(output).toContain('COMMAND_NOT_ALLOWED');
    expect(execFile.mock.calls.length).toBe(0);
  });

  test('denies allowlisted commands when confirmation is missing', async () => {
    const orchestrator = new VoiceOrchestrator({
      voice: {
        agent: {
          command_guard: {
            allowlist: {
              aiox: ['workers list'],
            },
            require_confirmation: true,
          },
        },
      },
    });

    const output = await orchestrator._runAiosCommand('workers list');

    expect(output).toContain('CONFIRMATION_REQUIRED');
    expect(execFile.mock.calls.length).toBe(0);
  });

  test('runs command only when allowlisted and confirmed', async () => {
    execFile.mockImplementation((_bin, _args, _opts, callback) => {
      callback(null, 'ok\n', '');
    });

    const orchestrator = new VoiceOrchestrator({
      voice: {
        agent: {
          command_guard: {
            allowlist: {
              aiox: ['workers list'],
            },
            require_confirmation: true,
          },
        },
      },
    });

    const output = await orchestrator._runAiosCommand('workers list', { confirmed: true });

    expect(output).toBe('ok');
    expect(execFile).toHaveBeenCalledWith(
      'aiox',
      ['workers', 'list'],
      expect.objectContaining({ timeout: 20000 }),
      expect.any(Function)
    );
  });

  test('emits structured failure log for missing aiox binary', async () => {
    execFile.mockImplementation((_bin, _args, _opts, callback) => {
      callback({ code: 'ENOENT', message: 'not found' }, '', '');
    });

    const logger = { event: jest.fn() };
    const orchestrator = new VoiceOrchestrator({
      runtime: { logger },
      voice: {
        agent: {
          command_guard: {
            allowlist: {
              aiox: ['workers list'],
            },
            require_confirmation: false,
          },
        },
      },
    });

    const output = await orchestrator._runAiosCommand('workers list');

    expect(output).toContain('executável "aiox" não encontrado');
    expect(logger.event).toHaveBeenCalledWith(
      'error',
      expect.objectContaining({
        event: 'command.aiox.failed',
        failureClass: 'binary_not_found',
        command: 'workers list',
      })
    );
  });

  test('emits structured failure log for timeout and non-zero exit', async () => {
    execFile
      .mockImplementationOnce((_bin, _args, _opts, callback) => {
        callback({ killed: true, signal: 'SIGTERM', message: 'timed out' }, '', '');
      })
      .mockImplementationOnce((_bin, _args, _opts, callback) => {
        callback({ code: 2, message: 'exit 2' }, '', 'invalid subcommand');
      });

    const logger = { event: jest.fn() };
    const orchestrator = new VoiceOrchestrator({
      runtime: { logger },
      voice: {
        agent: {
          command_guard: {
            allowlist: {
              aiox: ['workers list'],
            },
            require_confirmation: false,
          },
        },
      },
    });

    const timeoutOutput = await orchestrator._runAiosCommand('workers list');
    const exitOutput = await orchestrator._runAiosCommand('workers list');

    expect(timeoutOutput).toContain('tempo limite excedido');
    expect(exitOutput).toContain('invalid subcommand');
    expect(logger.event).toHaveBeenCalledWith(
      'error',
      expect.objectContaining({
        event: 'command.aiox.failed',
        failureClass: 'timeout',
      })
    );
    expect(logger.event).toHaveBeenCalledWith(
      'error',
      expect.objectContaining({
        event: 'command.aiox.failed',
        failureClass: 'exit_nonzero',
      })
    );
  });
});
