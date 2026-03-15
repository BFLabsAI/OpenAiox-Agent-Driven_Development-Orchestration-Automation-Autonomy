/**
 * Bridge for executing prompts through the Claude CLI.
 * Falls back gracefully when CLI is missing or execution fails.
 */

const { spawn } = require('child_process');

class ClaudeBridge {
  constructor(config = {}) {
    this.config = {
      command: 'claude',
      timeout: 60_000,
      model: 'claude-sonnet-4',
      maxTokens: 4096,
      streaming: true,
      ...config
    };

    this._initialized = false;
    this._availability = null;
    this._version = null;
    this._lastError = null;
  }

  async initialize() {
    const status = await this.getStatus();
    this._initialized = true;
    return status;
  }

  async isAvailable() {
    if (typeof this._availability === 'boolean') {
      return this._availability;
    }

    const probe = await this._execCommand(['--version'], {
      prompt: null,
      streaming: false,
      timeout: 5_000
    });

    const available = probe.success;
    this._availability = available;
    if (available) {
      this._version = (probe.content || '').trim() || 'unknown';
    } else {
      this._lastError = probe.error || null;
    }
    return available;
  }

  async execute(prompt, options = {}) {
    const startedAt = Date.now();
    const input = this._normalizePrompt(prompt);
    if (!input) {
      return this._failure('INVALID_PROMPT', 'Prompt must be a non-empty string', startedAt);
    }

    if (!await this.isAvailable()) {
      return this._failure('CLI_UNAVAILABLE', 'Claude CLI is not available', startedAt);
    }

    const args = this._buildArgs(options);
    const timeout = Number(options.timeout || this.config.timeout || 60_000);
    const result = await this._execCommand(args, {
      prompt: input,
      streaming: false,
      timeout,
      abortSignal: options.signal
    });

    if (!result.success) {
      this._lastError = result.error || null;
      return this._failure(
        result.error && result.error.code ? result.error.code : 'EXECUTION_FAILED',
        result.error && result.error.message ? result.error.message : 'Execution failed',
        startedAt,
        result
      );
    }

    return {
      success: true,
      content: result.content,
      model: String(options.model || this.config.model),
      usage: this._estimateUsage(input, result.content),
      duration: Date.now() - startedAt
    };
  }

  async executeStreaming(prompt, onChunk, options = {}) {
    const startedAt = Date.now();
    const input = this._normalizePrompt(prompt);
    if (!input) {
      return this._failure('INVALID_PROMPT', 'Prompt must be a non-empty string', startedAt);
    }

    if (typeof onChunk !== 'function') {
      return this._failure('INVALID_CALLBACK', 'onChunk callback must be a function', startedAt);
    }

    if (!await this.isAvailable()) {
      return this._failure('CLI_UNAVAILABLE', 'Claude CLI is not available', startedAt);
    }

    const args = this._buildArgs(options);
    const timeout = Number(options.timeout || this.config.timeout || 60_000);
    const result = await this._execCommand(args, {
      prompt: input,
      streaming: true,
      timeout,
      abortSignal: options.signal,
      onChunk
    });

    if (!result.success) {
      this._lastError = result.error || null;
      return this._failure(
        result.error && result.error.code ? result.error.code : 'EXECUTION_FAILED',
        result.error && result.error.message ? result.error.message : 'Streaming execution failed',
        startedAt,
        result
      );
    }

    return {
      success: true,
      content: result.content,
      model: String(options.model || this.config.model),
      usage: this._estimateUsage(input, result.content),
      duration: Date.now() - startedAt
    };
  }

  async getStatus() {
    const available = await this.isAvailable();
    return {
      available,
      command: this.config.command,
      version: this._version,
      initialized: this._initialized,
      model: this.config.model,
      lastError: this._lastError
    };
  }

  _normalizePrompt(prompt) {
    return typeof prompt === 'string' ? prompt.trim() : '';
  }

  _buildArgs(options = {}) {
    if (Array.isArray(options.args) && options.args.length > 0) {
      return options.args.slice();
    }
    if (Array.isArray(this.config.args) && this.config.args.length > 0) {
      return this.config.args.slice();
    }
    return [];
  }

  _estimateUsage(input, output) {
    const count = (text) => {
      const tokens = String(text || '').trim().split(/\s+/).filter(Boolean);
      return tokens.length;
    };
    return {
      inputTokens: count(input),
      outputTokens: count(output)
    };
  }

  _failure(code, message, startedAt, rawResult = null) {
    return {
      success: false,
      content: '',
      model: String(this.config.model),
      usage: { inputTokens: 0, outputTokens: 0 },
      duration: Date.now() - startedAt,
      error: { code, message },
      raw: rawResult
    };
  }

  _execCommand(args, { prompt, streaming, timeout, abortSignal, onChunk }) {
    return new Promise((resolve) => {
      const command = this.config.command;
      let stdout = '';
      let stderr = '';
      let settled = false;

      const child = spawn(command, args, {
        stdio: ['pipe', 'pipe', 'pipe']
      });

      const finish = (result) => {
        if (settled) return;
        settled = true;
        resolve(result);
      };

      const timer = setTimeout(() => {
        try {
          child.kill('SIGTERM');
        } catch (_) {
          // Ignore process kill failures; we still return timeout.
        }
        finish({
          success: false,
          content: stdout.trim(),
          error: { code: 'TIMEOUT', message: `Command timed out after ${timeout}ms` }
        });
      }, timeout);

      if (abortSignal) {
        const abortHandler = () => {
          try {
            child.kill('SIGTERM');
          } catch (_) {
            // Ignore process kill failures on cancellation.
          }
          finish({
            success: false,
            content: stdout.trim(),
            error: { code: 'ABORTED', message: 'Execution was aborted' }
          });
        };
        if (abortSignal.aborted) {
          abortHandler();
        } else {
          abortSignal.addEventListener('abort', abortHandler, { once: true });
        }
      }

      child.stdout.on('data', (chunk) => {
        const text = chunk.toString('utf8');
        stdout += text;
        if (streaming) {
          try {
            onChunk(text);
          } catch (_) {
            // Consumer callback errors must not crash bridge execution.
          }
        }
      });

      child.stderr.on('data', (chunk) => {
        stderr += chunk.toString('utf8');
      });

      child.on('error', (err) => {
        clearTimeout(timer);
        finish({
          success: false,
          content: stdout.trim(),
          error: { code: 'SPAWN_ERROR', message: err.message || 'Failed to spawn CLI process' }
        });
      });

      child.on('close', (code) => {
        clearTimeout(timer);
        if (code === 0) {
          finish({ success: true, content: stdout.trim() });
          return;
        }

        const message = (stderr || stdout || '').trim() || `Command exited with code ${code}`;
        finish({
          success: false,
          content: stdout.trim(),
          error: { code: 'NON_ZERO_EXIT', message }
        });
      });

      if (prompt !== null && prompt !== undefined) {
        try {
          child.stdin.write(String(prompt));
        } catch (_) {
          // Keep execution alive; process may not accept stdin.
        }
      }
      try {
        child.stdin.end();
      } catch (_) {
        // Ignore stdin close failures.
      }
    });
  }
}

module.exports = {
  ClaudeBridge
};

