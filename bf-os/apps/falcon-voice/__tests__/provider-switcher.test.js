'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const { CLISwitcher } = require('../providers/switcher');

function makeTempConfigFile(content = 'ide:\n  selected:\n    - claude-code\n') {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-switcher-test-'));
  const file = path.join(dir, 'core-config.yaml');
  fs.writeFileSync(file, content, 'utf8');
  return { dir, file };
}

describe('CLISwitcher', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('reads persisted provider from core config and detects switch commands', () => {
    const { dir, file } = makeTempConfigFile();

    try {
      const switcher = new CLISwitcher({ coreConfigPath: file });

      expect(switcher.getCurrentProvider()).toBe('claude');

      const cmd = switcher.detectCommand('Falcon, switch to codex please');
      expect(cmd).toEqual(expect.objectContaining({ provider: 'codex' }));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('switches providers and persists preferred IDE id', async () => {
    const { dir, file } = makeTempConfigFile();

    try {
      const switcher = new CLISwitcher({
        coreConfigPath: file,
        initialProvider: 'claude',
        providers: {
          claude: {
            command: 'node',
            displayName: 'Claude',
            activationPhrases: ['switch to claude'],
          },
          codex: {
            command: 'node',
            displayName: 'Codex',
            activationPhrases: ['switch to codex'],
          },
        },
      });

      const eventHandler = jest.fn();
      switcher.on('switched', eventHandler);

      const result = await switcher.switch('codex');

      expect(result).toEqual(expect.objectContaining({
        success: true,
        changed: true,
        from: 'claude',
        to: 'codex',
        persisted: true,
      }));
      expect(eventHandler).toHaveBeenCalledWith('claude', 'codex');
      expect(switcher.getCurrentProvider()).toBe('codex');

      const persisted = fs.readFileSync(file, 'utf8');
      expect(persisted).toContain('selected:');
      expect(persisted).toContain('- codex');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('fails with PROVIDER_UNAVAILABLE when command is not installed', async () => {
    const { dir, file } = makeTempConfigFile('ide:\n  selected:\n    - codex\n');

    try {
      const switcher = new CLISwitcher({
        coreConfigPath: file,
        providers: {
          codex: {
            command: 'node',
            displayName: 'Codex',
            activationPhrases: ['switch to codex'],
          },
          claude: {
            command: 'definitely-not-installed-falcon-cli',
            displayName: 'Claude',
            activationPhrases: ['switch to claude'],
          },
        },
      });

      const failed = jest.fn();
      switcher.on('switch_failed', failed);

      const result = await switcher.switch('claude');

      expect(result.success).toBe(false);
      expect(result.error).toEqual(expect.objectContaining({ code: 'PROVIDER_UNAVAILABLE' }));
      expect(failed).toHaveBeenCalled();
      expect(switcher.getCurrentProvider()).toBe('codex');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test('returns no-op result when switching to the active provider', async () => {
    const { dir, file } = makeTempConfigFile('ide:\n  selected:\n    - codex\n');

    try {
      const switcher = new CLISwitcher({
        coreConfigPath: file,
        providers: {
          codex: {
            command: 'node',
            displayName: 'Codex',
            activationPhrases: ['switch to codex'],
          },
        },
      });

      const result = await switcher.switch('codex');

      expect(result).toEqual(expect.objectContaining({
        success: true,
        changed: false,
        from: 'codex',
        to: 'codex',
      }));
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
