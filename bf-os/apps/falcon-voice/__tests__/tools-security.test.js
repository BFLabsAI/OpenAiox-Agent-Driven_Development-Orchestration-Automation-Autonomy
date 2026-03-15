'use strict';

const fs = require('fs');
const os = require('os');
const path = require('path');

const { createFalconTools } = require('../agent/tools');

function findTool(tools, name) {
  return tools.find((tool) => tool.name === name);
}

describe('file_ops credential/secret protections', () => {
  test('denies direct reads to sensitive paths with explicit denial response', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-tools-sensitive-'));

    try {
      fs.writeFileSync(path.join(root, '.env'), 'API_KEY=supersecret\n', 'utf8');
      const tools = createFalconTools({}, { rootDir: root, cwd: root });
      const fileOps = findTool(tools, 'file_ops');

      const result = await fileOps.execute({ op: 'read', filePath: '.env' });

      expect(result.success).toBe(false);
      expect(result.error.code).toBe('PATH_DENIED');
      expect(result.error.message).toContain('Access denied');
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });

  test('filters sensitive entries from directory listings', async () => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'falcon-tools-list-'));

    try {
      fs.writeFileSync(path.join(root, '.env.local'), 'token=123\n', 'utf8');
      fs.writeFileSync(path.join(root, 'README.md'), '# visible\n', 'utf8');
      const tools = createFalconTools({}, { rootDir: root, cwd: root });
      const fileOps = findTool(tools, 'file_ops');

      const result = await fileOps.execute({ op: 'list' });

      expect(result.success).toBe(true);
      const names = result.data.entries.map((entry) => entry.name);
      expect(names).toContain('README.md');
      expect(names.includes('.env.local')).toBe(false);
    } finally {
      fs.rmSync(root, { recursive: true, force: true });
    }
  });
});
