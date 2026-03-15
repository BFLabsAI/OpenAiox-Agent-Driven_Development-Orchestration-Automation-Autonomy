/**
 * Falcon agent tools.
 * Tools are dependency-injected and safe by default.
 */

const fs = require('fs');
const path = require('path');
const { execFile } = require('child_process');

function createFalconTools(deps = {}, config = {}) {
  const toolTimeout = Number(config.timeout || 30_000);
  const cwd = config.cwd || process.cwd();
  const rootDir = config.rootDir || cwd;
  const commandGuard = createCommandGuard(config.commandGuard || config.command_guard || {});

  const switchCLITool = {
    name: 'switch_cli',
    description: 'Switch between AI CLI providers (claude, codex)',
    parameters: {
      type: 'object',
      properties: {
        provider: {
          type: 'string',
          enum: ['claude', 'codex'],
          description: 'The provider to switch to'
        }
      },
      required: ['provider']
    },
    execute: async (params = {}) => {
      const provider = String(params.provider || '').toLowerCase().trim();
      if (!provider) {
        return fail('INVALID_PARAMS', 'provider is required');
      }

      if (!deps.switcher || typeof deps.switcher.switch !== 'function') {
        return fail('SWITCHER_UNAVAILABLE', 'Provider switcher is not configured');
      }

      const result = await deps.switcher.switch(provider);
      if (!result || !result.success) {
        const err = result && result.error ? result.error : { code: 'SWITCH_FAILED', message: 'Failed to switch provider' };
        return fail(err.code || 'SWITCH_FAILED', err.message || 'Failed to switch provider');
      }

      return ok({
        provider,
        from: result.from,
        to: result.to,
        changed: Boolean(result.changed)
      });
    }
  };

  const aiosCommandTool = {
    name: 'aiox_command',
    description: 'Execute AIOX CLI commands such as status, workers list, and qa run',
    parameters: {
      type: 'object',
      properties: {
        command: { type: 'string', description: 'Command string after `aiox`' }
      },
      required: ['command']
    },
    execute: async (params = {}) => {
      const command = String(params.command || '').trim();
      if (!command) {
        return fail('INVALID_PARAMS', 'command is required');
      }

      const guard = guardAioxCommand(command, params, commandGuard);
      if (!guard.success) {
        return fail(guard.error.code, guard.error.message, guard);
      }

      const parts = command.split(/\s+/).filter(Boolean);
      if (parts.length === 0) {
        return fail('INVALID_PARAMS', 'command is required');
      }

      const result = await runExecFile('aiox', parts, { timeout: toolTimeout, cwd });
      if (!result.success) {
        return fail(result.error.code, result.error.message, result);
      }
      return ok({ command, output: result.stdout });
    }
  };

  const execCodeTool = {
    name: 'exec_code',
    description: 'Execute a command in the local workspace with timeout limits',
    parameters: {
      type: 'object',
      properties: {
        cmd: { type: 'string', description: 'Executable command' },
        args: {
          type: 'array',
          items: { type: 'string' },
          description: 'Optional command arguments'
        }
      },
      required: ['cmd']
    },
    execute: async (params = {}) => {
      const cmd = String(params.cmd || '').trim();
      const args = Array.isArray(params.args) ? params.args.map((x) => String(x)) : [];
      if (!cmd) return fail('INVALID_PARAMS', 'cmd is required');

      const guard = guardExecCommand(cmd, args, params, commandGuard);
      if (!guard.success) {
        return fail(guard.error.code, guard.error.message, guard);
      }

      const result = await runExecFile(cmd, args, { timeout: toolTimeout, cwd });
      if (!result.success) {
        return fail(result.error.code, result.error.message, result);
      }
      return ok({
        cmd,
        args,
        stdout: result.stdout,
        stderr: result.stderr
      });
    }
  };

  const fileOpsTool = {
    name: 'file_ops',
    description: 'Read/write/list files in workspace root with path safety checks',
    parameters: {
      type: 'object',
      properties: {
        op: { type: 'string', enum: ['read', 'write', 'append', 'exists', 'list'] },
        filePath: { type: 'string', description: 'Relative path for file operations' },
        content: { type: 'string', description: 'Content for write/append' }
      },
      required: ['op']
    },
    execute: async (params = {}) => {
      const op = String(params.op || '').trim();
      const filePath = String(params.filePath || '').trim();
      const content = typeof params.content === 'string' ? params.content : '';

      try {
        if (op === 'list') {
          const listDenial = getSensitivePathDenial(filePath || '.', rootDir);
          if (listDenial) {
            return fail('PATH_DENIED', listDenial.message, listDenial);
          }

          const listTarget = filePath ? resolveSafe(filePath, rootDir) : rootDir;
          const entries = await fs.promises.readdir(listTarget, { withFileTypes: true });
          const relativeListTarget = path.relative(rootDir, listTarget) || '.';
          const filteredEntries = entries.filter((entry) => {
            const entryPath = relativeListTarget === '.'
              ? entry.name
              : path.join(relativeListTarget, entry.name);
            return !getSensitivePathDenial(entryPath, rootDir);
          });
          return ok({
            path: relativeListTarget,
            entries: filteredEntries.map((e) => ({
              name: e.name,
              type: e.isDirectory() ? 'dir' : 'file'
            }))
          });
        }

        if (!filePath) return fail('INVALID_PARAMS', 'filePath is required for this operation');
        const denial = getSensitivePathDenial(filePath, rootDir);
        if (denial) {
          return fail('PATH_DENIED', denial.message, denial);
        }

        const target = resolveSafe(filePath, rootDir);

        if (op === 'read') {
          const text = await fs.promises.readFile(target, 'utf8');
          return ok({ filePath, content: text });
        }

        if (op === 'write') {
          await fs.promises.mkdir(path.dirname(target), { recursive: true });
          await fs.promises.writeFile(target, content, 'utf8');
          return ok({ filePath, bytes: Buffer.byteLength(content, 'utf8') });
        }

        if (op === 'append') {
          await fs.promises.mkdir(path.dirname(target), { recursive: true });
          await fs.promises.appendFile(target, content, 'utf8');
          return ok({ filePath, bytes: Buffer.byteLength(content, 'utf8') });
        }

        if (op === 'exists') {
          const exists = await pathExists(target);
          return ok({ filePath, exists });
        }

        return fail('INVALID_PARAMS', `Unsupported op: ${op}`);
      } catch (error) {
        return fail(error.code || 'FILE_OP_FAILED', error.message || 'File operation failed');
      }
    }
  };

  const webSearchTool = {
    name: 'web_search',
    description: 'Search the web when a webSearch dependency is configured',
    parameters: {
      type: 'object',
      properties: {
        query: { type: 'string', description: 'Search query text' }
      },
      required: ['query']
    },
    execute: async (params = {}) => {
      const query = String(params.query || '').trim();
      if (!query) return fail('INVALID_PARAMS', 'query is required');

      if (typeof deps.webSearch !== 'function') {
        return fail('TOOL_UNAVAILABLE', 'webSearch dependency is not configured');
      }

      try {
        const result = await deps.webSearch(query);
        return ok({ query, result });
      } catch (error) {
        return fail(error.code || 'WEB_SEARCH_FAILED', error.message || 'Web search failed');
      }
    }
  };

  return [switchCLITool, aiosCommandTool, execCodeTool, fileOpsTool, webSearchTool];
}

function ok(data) {
  return { success: true, data };
}

function fail(code, message, raw = null) {
  return { success: false, error: { code, message }, raw };
}

function resolveSafe(relativeOrAbsolute, rootDir) {
  const absolute = path.resolve(rootDir, relativeOrAbsolute);
  const rel = path.relative(rootDir, absolute);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    throw Object.assign(new Error('Path escapes workspace root'), { code: 'PATH_NOT_ALLOWED' });
  }
  return absolute;
}

function pathExists(targetPath) {
  return fs.promises
    .access(targetPath)
    .then(() => true)
    .catch(() => false);
}

function runExecFile(command, args, options = {}) {
  return new Promise((resolve) => {
    execFile(command, args, { timeout: options.timeout, cwd: options.cwd }, (error, stdout, stderr) => {
      if (error) {
        const message = stderr ? String(stderr).trim() : error.message;
        resolve({
          success: false,
          stdout: String(stdout || ''),
          stderr: String(stderr || ''),
          error: {
            code: error.code || 'EXEC_FAILED',
            message: message || 'Command execution failed'
          }
        });
        return;
      }
      resolve({
        success: true,
        stdout: String(stdout || '').trim(),
        stderr: String(stderr || '').trim()
      });
    });
  });
}

function createCommandGuard(config = {}) {
  const allowlist = (config.allowlist && typeof config.allowlist === 'object') ? config.allowlist : {};
  return {
    enabled: config.enabled !== false,
    requireConfirmation: config.require_confirmation !== false && config.requireConfirmation !== false,
    allowlist: {
      aiox: toNormalizedAllowlist(allowlist.aiox || ['status', 'workers list', 'qa run']),
      exec: toNormalizedAllowlist(
        allowlist.exec || ['node', 'npm', 'pnpm', 'yarn', 'git', 'ls', 'pwd', 'cat', 'echo', 'rg']
      ),
    },
  };
}

function guardAioxCommand(command, params, guard) {
  if (!guard.enabled) {
    return { success: true };
  }

  const normalized = normalizeCommand(command);
  if (!isAllowedByPrefix(normalized, guard.allowlist.aiox)) {
    return {
      success: false,
      error: {
        code: 'COMMAND_NOT_ALLOWED',
        message: `aiox command is not allowlisted: ${command}`,
      },
    };
  }

  if (guard.requireConfirmation && !isConfirmed(params.confirmed)) {
    return {
      success: false,
      error: {
        code: 'CONFIRMATION_REQUIRED',
        message: `confirmation required for: aiox ${command}`,
      },
    };
  }

  return { success: true };
}

function guardExecCommand(cmd, args, params, guard) {
  if (!guard.enabled) {
    return { success: true };
  }

  const executable = normalizeCommand(cmd);
  if (!isAllowedByPrefix(executable, guard.allowlist.exec)) {
    return {
      success: false,
      error: {
        code: 'COMMAND_NOT_ALLOWED',
        message: `exec command is not allowlisted: ${cmd}`,
      },
    };
  }

  if (guard.requireConfirmation && !isConfirmed(params.confirmed)) {
    return {
      success: false,
      error: {
        code: 'CONFIRMATION_REQUIRED',
        message: `confirmation required for: ${[cmd, ...args].join(' ')}`,
      },
    };
  }

  return { success: true };
}

function toNormalizedAllowlist(values) {
  if (!Array.isArray(values)) {
    return [];
  }
  return values
    .map((value) => normalizeCommand(value))
    .filter(Boolean);
}

function normalizeCommand(value) {
  return String(value || '')
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
}

function isAllowedByPrefix(candidate, allowlist) {
  if (!candidate || !Array.isArray(allowlist) || allowlist.length === 0) {
    return false;
  }

  return allowlist.some((allowed) => candidate === allowed || candidate.startsWith(`${allowed} `));
}

function isConfirmed(value) {
  if (value === true) {
    return true;
  }
  return ['true', '1', 'yes', 'confirm'].includes(String(value || '').trim().toLowerCase());
}

function getSensitivePathDenial(inputPath, rootDir) {
  const absolute = path.resolve(rootDir, inputPath || '.');
  const rel = path.relative(rootDir, absolute);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }

  const normalized = `/${rel.replace(/\\/g, '/').toLowerCase()}`;
  const rules = [
    { name: 'env_file', regex: /\/\.env(?:\..+)?$/ },
    { name: 'ssh_dir', regex: /\/\.ssh(?:\/|$)/ },
    { name: 'aws_dir', regex: /\/\.aws(?:\/|$)/ },
    { name: 'gnupg_dir', regex: /\/\.gnupg(?:\/|$)/ },
    { name: 'netrc_file', regex: /\/\.netrc$/ },
    { name: 'npmrc_file', regex: /\/\.npmrc$/ },
    { name: 'private_key', regex: /\/id_(?:rsa|dsa|ecdsa|ed25519)(?:\.pub)?$/ },
    { name: 'credentials_dir', regex: /\/(?:credentials?|secrets?)(?:\/|$)/ },
  ];

  const blocked = rules.find((rule) => rule.regex.test(normalized));
  if (!blocked) {
    return null;
  }

  return {
    denied: true,
    reason: blocked.name,
    path: rel || '.',
    message: `Access denied: path contains credentials/secrets (${rel || '.'})`,
  };
}

const tools = createFalconTools();

module.exports = {
  createFalconTools,
  tools,
  __private: {
    createCommandGuard,
    guardAioxCommand,
    guardExecCommand,
    toNormalizedAllowlist,
    normalizeCommand,
    isAllowedByPrefix,
    isConfirmed,
  },
};
