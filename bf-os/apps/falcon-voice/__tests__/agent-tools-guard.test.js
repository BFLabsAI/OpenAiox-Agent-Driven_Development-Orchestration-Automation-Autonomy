'use strict';

let createFalconTools;
let guardFns;
let execFile;

function loadToolsModule() {
  jest.resetModules();
  jest.doMock('child_process', () => ({ execFile: jest.fn() }));
  ({ execFile } = require('child_process'));

  const toolsModule = require('../agent/tools');
  createFalconTools = toolsModule.createFalconTools;
  guardFns = toolsModule.__private;
}

function findTool(tools, name) {
  return tools.find((tool) => tool.name === name);
}

describe('guardAioxCommand and guardExecCommand', () => {
  beforeEach(() => {
    loadToolsModule();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('guardAioxCommand blocks non-allowlisted commands', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { aiox: ['status'] },
    });

    const result = guardFns.guardAioxCommand('workers list', { confirmed: true }, guard);

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('COMMAND_NOT_ALLOWED');
  });

  test('guardAioxCommand allows normalized allowlisted prefix with confirmation', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { aiox: ['status'] },
    });

    const result = guardFns.guardAioxCommand('  STATUS   --json  ', { confirmed: 'yes' }, guard);

    expect(result.success).toBe(true);
  });

  test('guardAioxCommand requires confirmation when enabled', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { aiox: ['status'] },
      require_confirmation: true,
    });

    const result = guardFns.guardAioxCommand('status', {}, guard);

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('CONFIRMATION_REQUIRED');
  });

  test('guardAioxCommand bypasses checks when guard is disabled', () => {
    const guard = guardFns.createCommandGuard({
      enabled: false,
      allowlist: { aiox: ['status'] },
    });

    const result = guardFns.guardAioxCommand('dangerous command', {}, guard);

    expect(result.success).toBe(true);
  });

  test('guardExecCommand accepts all supported confirmation values', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { exec: ['node'] },
      require_confirmation: true,
    });

    for (const confirmed of [true, 'true', '1', 'yes', 'confirm']) {
      const result = guardFns.guardExecCommand(' NODE ', ['-v'], { confirmed }, guard);
      expect(result.success).toBe(true);
    }
  });

  test('guardExecCommand blocks non-allowlisted executables', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { exec: ['node'] },
    });

    const result = guardFns.guardExecCommand('sh', ['-lc', 'echo hi'], { confirmed: true }, guard);

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('COMMAND_NOT_ALLOWED');
  });

  test('guardExecCommand skips confirmation when requireConfirmation is false', () => {
    const guard = guardFns.createCommandGuard({
      allowlist: { exec: ['node'] },
      requireConfirmation: false,
    });

    const result = guardFns.guardExecCommand('node', ['-v'], {}, guard);

    expect(result.success).toBe(true);
  });

  test('aiox_command tool does not execute when confirmation is missing', async () => {
    const tools = createFalconTools({}, {
      commandGuard: {
        allowlist: { aiox: ['status'] },
        require_confirmation: true,
      },
    });
    const aiosTool = findTool(tools, 'aiox_command');

    const result = await aiosTool.execute({ command: 'status' });

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('CONFIRMATION_REQUIRED');
    expect(execFile).toHaveBeenCalledTimes(0);
  });

  test('aiox_command tool executes confirmed allowlisted commands', async () => {
    execFile.mockImplementation((cmd, args, opts, callback) => {
      callback(null, 'ok from aiox\n', '');
    });

    const tools = createFalconTools({}, {
      commandGuard: {
        allowlist: { aiox: ['status'] },
      },
    });
    const aiosTool = findTool(tools, 'aiox_command');

    const result = await aiosTool.execute({
      command: 'status --json',
      confirmed: 'true',
    });

    expect(result.success).toBe(true);
    expect(result.data.output).toBe('ok from aiox');
    expect(execFile).toHaveBeenCalledTimes(1);
    expect(execFile.mock.calls[0][0]).toBe('aiox');
    expect(execFile.mock.calls[0][1]).toEqual(['status', '--json']);
  });

  test('exec_code tool blocks non-allowlisted commands before execution', async () => {
    const tools = createFalconTools({}, {
      commandGuard: {
        allowlist: { exec: ['node'] },
      },
    });
    const execTool = findTool(tools, 'exec_code');

    const result = await execTool.execute({ cmd: 'bash', args: ['-lc', 'echo no'], confirmed: true });

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('COMMAND_NOT_ALLOWED');
    expect(execFile).toHaveBeenCalledTimes(0);
  });

  test('exec_code tool runs allowlisted confirmed command', async () => {
    execFile.mockImplementation((cmd, args, opts, callback) => {
      callback(null, 'v20.11.0\n', '');
    });

    const tools = createFalconTools({}, {
      commandGuard: {
        allowlist: { exec: ['node'] },
        require_confirmation: true,
      },
    });
    const execTool = findTool(tools, 'exec_code');

    const result = await execTool.execute({ cmd: 'node', args: ['-v'], confirmed: 'confirm' });

    expect(result.success).toBe(true);
    expect(result.data.stdout).toBe('v20.11.0');
    expect(execFile).toHaveBeenCalledTimes(1);
    expect(execFile.mock.calls[0][0]).toBe('node');
    expect(execFile.mock.calls[0][1]).toEqual(['-v']);
  });
});
