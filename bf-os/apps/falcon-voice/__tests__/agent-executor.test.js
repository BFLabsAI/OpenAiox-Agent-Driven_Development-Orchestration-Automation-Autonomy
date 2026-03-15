'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const { FalconAgent } = require('../agent/executor');
const { createFalconTools } = require('../agent/tools');

function findTool(tools, name) {
  return tools.find((tool) => tool.name === name);
}

describe('FalconAgent and tools', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('switch_cli tool fails when switcher dependency is missing', async () => {
    const tools = createFalconTools({}, {});
    const switchTool = findTool(tools, 'switch_cli');

    const result = await switchTool.execute({ provider: 'codex' });

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('SWITCHER_UNAVAILABLE');
  });

  test('file_ops tool prevents escaping root directory', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-tools-root-'));

    try {
      const tools = createFalconTools({}, { rootDir: root, cwd: root });
      const fileOps = findTool(tools, 'file_ops');
      const result = await fileOps.execute({ op: 'read', filePath: '../secrets.txt' });

      expect(result.success).toBe(false);
      expect(result.error.code).toBe('PATH_NOT_ALLOWED');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test('FalconAgent invokes switch_cli in fallback planner', async () => {
    const switchTool = {
      name: 'switch_cli',
      execute: jest.fn().mockResolvedValue({
        success: true,
        data: { to: 'codex', provider: 'codex', changed: true },
      }),
    };

    const agent = new FalconAgent({}, [switchTool]);
    const result = await agent.invoke('please switch to codex now');

    expect(result.success).toBe(true);
    expect(result.content).toContain('codex');
    expect(result.toolCalls).toHaveLength(1);
    expect(switchTool.execute).toHaveBeenCalledWith({ provider: 'codex' });
  });

  test('FalconAgent reports TOOL_NOT_FOUND when planned tool is absent', async () => {
    const agent = new FalconAgent({}, []);
    jest.spyOn(agent, '_planFromInput').mockReturnValue({ toolName: 'not_real', params: {} });

    const result = await agent.invoke('trigger missing tool');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('TOOL_NOT_FOUND');
  });

  test('FalconAgent returns failure when tool execution fails', async () => {
    const switchTool = {
      name: 'switch_cli',
      execute: jest.fn().mockResolvedValue({
        success: false,
        error: { code: 'SWITCH_FAILED', message: 'cannot switch' },
      }),
    };

    const agent = new FalconAgent({}, [switchTool]);
    const result = await agent.invoke('switch to claude');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('SWITCH_FAILED');
    expect(result.content).toContain('cannot switch');
  });

  test('FalconAgent rejects empty input', async () => {
    const agent = new FalconAgent({}, []);
    const result = await agent.invoke('   ');

    expect(result.success).toBe(false);
    expect(result.error.code).toBe('INVALID_INPUT');
  });
});
