/**
 * FalconAgent executor with optional LangChain awareness.
 * Falls back to a lightweight planner/tool-runner if LangChain is unavailable.
 */

const { createMemory } = require('./memory');
const { createFalconTools } = require('./tools');

class FalconAgent {
  constructor(config = {}, tools = null) {
    this.config = config;
    this.memory = createMemory(config.memory || {});
    this.transcriptSanitization = {
      enabled: !(
        config.transcript_sanitization
        && config.transcript_sanitization.enabled === false
      )
    };
    this.tools = [];
    this.toolMap = new Map();
    this.runtime = {
      initialized: false,
      mode: 'fallback',
      langChainAvailable: false,
      lastError: null
    };

    const providedTools = Array.isArray(tools)
      ? tools
      : createFalconTools(config.dependencies || {}, {
        ...(config.tools || {}),
        commandGuard: config.command_guard || {},
      });
    for (const tool of providedTools) {
      this.addTool(tool);
    }
  }

  async initialize() {
    this.runtime.langChainAvailable = this._hasLangChain();

    // Keep runtime decoupled from heavyweight setup by default.
    if (this.runtime.langChainAvailable && this.config.useLangChain === true) {
      this.runtime.mode = 'langchain';
    } else {
      this.runtime.mode = 'fallback';
    }

    this.runtime.initialized = true;
    return {
      success: true,
      mode: this.runtime.mode,
      langChainAvailable: this.runtime.langChainAvailable,
      tools: [...this.toolMap.keys()]
    };
  }

  async invoke(input) {
    const startedAt = Date.now();
    const text = String(input || '').trim();
    if (!text) {
      return this._result(false, '', startedAt, { code: 'INVALID_INPUT', message: 'Input cannot be empty' });
    }

    if (!this.runtime.initialized) {
      await this.initialize();
    }

    const sanitizedInput = this._sanitizeInput(text);
    const safeText = sanitizedInput.text;
    this.memory.addMessage('user', safeText, {
      redacted: sanitizedInput.wasRedacted,
      redactions: sanitizedInput.redactions,
    });

    try {
      const response = this.runtime.mode === 'langchain'
        ? await this._invokeLangChain(safeText)
        : await this._invokeFallback(safeText);

      this.memory.addMessage('assistant', response.content, { mode: response.mode });
      return response;
    } catch (error) {
      const err = {
        code: error.code || 'AGENT_INVOKE_FAILED',
        message: error.message || 'Agent invocation failed'
      };
      this.runtime.lastError = err;
      const fallbackText = 'I hit an internal error while processing that request.';
      this.memory.addMessage('assistant', fallbackText, { error: err.code });
      return this._result(false, fallbackText, startedAt, err, [], this.runtime.mode);
    }
  }

  getMemory() {
    return this.memory;
  }

  clearMemory() {
    this.memory.clear();
    return { success: true };
  }

  addTool(tool) {
    if (!tool || typeof tool.name !== 'string' || typeof tool.execute !== 'function') {
      return { success: false, error: { code: 'INVALID_TOOL', message: 'Tool must include name and execute()' } };
    }
    this.toolMap.set(tool.name, tool);
    this.tools = [...this.toolMap.values()];
    return { success: true, tool: tool.name };
  }

  async _invokeLangChain(text) {
    // Optional mode. If no explicit LangChain chain is configured, use fallback execution.
    if (!this.config.langchainExecutor || typeof this.config.langchainExecutor !== 'function') {
      return this._invokeFallback(text);
    }

    const startedAt = Date.now();
    const result = await this.config.langchainExecutor({
      input: text,
      tools: this.tools,
      memory: this.memory
    });

    const content = result && typeof result.content === 'string'
      ? result.content
      : String(result || '');
    const toolCalls = Array.isArray(result && result.toolCalls) ? result.toolCalls : [];

    return this._result(true, content, startedAt, null, toolCalls, 'langchain');
  }

  async _invokeFallback(text) {
    const startedAt = Date.now();
    const plan = this._planFromInput(text);
    if (!plan.toolName) {
      const content = 'I can help with provider switching, AIOX commands, code execution, and file operations.';
      return this._result(true, content, startedAt, null, [], 'fallback');
    }

    const tool = this.toolMap.get(plan.toolName);
    if (!tool) {
      return this._result(
        false,
        `Tool "${plan.toolName}" is not available.`,
        startedAt,
        { code: 'TOOL_NOT_FOUND', message: `Unknown tool: ${plan.toolName}` },
        [],
        'fallback'
      );
    }

    const execution = await tool.execute(plan.params);
    const toolCall = {
      name: tool.name,
      params: plan.params,
      success: Boolean(execution && execution.success)
    };

    if (!execution || !execution.success) {
      const error = execution && execution.error
        ? execution.error
        : { code: 'TOOL_FAILED', message: 'Tool execution failed' };
      if (error.code === 'CONFIRMATION_REQUIRED') {
        const content = this._confirmationMessage(plan);
        return this._result(false, content, startedAt, error, [toolCall], 'fallback');
      }
      if (error.code === 'COMMAND_NOT_ALLOWED') {
        const content = `Blocked by command allowlist: ${error.message}`;
        return this._result(false, content, startedAt, error, [toolCall], 'fallback');
      }
      const content = `Tool ${tool.name} failed: ${error.message}`;
      return this._result(false, content, startedAt, error, [toolCall], 'fallback');
    }

    const content = this._toolSuccessMessage(tool.name, execution.data);
    return this._result(true, content, startedAt, null, [toolCall], 'fallback');
  }

  _planFromInput(text) {
    const normalized = text.toLowerCase();

    if (normalized.startsWith('confirm aiox ')) {
      return {
        toolName: 'aiox_command',
        params: { command: text.slice('confirm aiox '.length).trim(), confirmed: true }
      };
    }

    if (/(switch|muda|usar|use).*(claude|codex)/.test(normalized)) {
      const provider = normalized.includes('codex') ? 'codex' : 'claude';
      return { toolName: 'switch_cli', params: { provider } };
    }

    if (normalized.startsWith('aiox ')) {
      return { toolName: 'aiox_command', params: { command: text.slice(5).trim() } };
    }

    if (/(workers list|status|qa run)/.test(normalized)) {
      if (normalized.includes('workers list')) return { toolName: 'aiox_command', params: { command: 'workers list' } };
      if (normalized.includes('qa run')) return { toolName: 'aiox_command', params: { command: 'qa run' } };
      return { toolName: 'aiox_command', params: { command: 'status' } };
    }

    if (normalized.startsWith('confirm run ')) {
      const shellCmd = text.slice('confirm run '.length).trim();
      return { toolName: 'exec_code', params: { cmd: 'sh', args: ['-lc', shellCmd], confirmed: true } };
    }

    if (normalized.startsWith('run ')) {
      return { toolName: 'exec_code', params: { cmd: 'sh', args: ['-lc', text.slice(4)] } };
    }

    if (normalized.startsWith('read file ')) {
      return { toolName: 'file_ops', params: { op: 'read', filePath: text.slice(10).trim() } };
    }

    if (normalized.startsWith('write file ')) {
      const rest = text.slice(11);
      const splitAt = rest.indexOf('::');
      if (splitAt > 0) {
        const filePath = rest.slice(0, splitAt).trim();
        const content = rest.slice(splitAt + 2);
        return { toolName: 'file_ops', params: { op: 'write', filePath, content } };
      }
    }

    return { toolName: null, params: {} };
  }

  _toolSuccessMessage(toolName, data) {
    if (toolName === 'switch_cli') {
      return `Switched provider to ${data.to || data.provider}.`;
    }
    if (toolName === 'aiox_command') {
      return data && data.output ? data.output : 'AIOX command executed successfully.';
    }
    if (toolName === 'exec_code') {
      return data && data.stdout ? data.stdout : 'Command executed successfully.';
    }
    if (toolName === 'file_ops') {
      if (data && typeof data.content === 'string') return data.content;
      return 'File operation completed successfully.';
    }
    return 'Done.';
  }

  _result(success, content, startedAt, error = null, toolCalls = [], mode = 'fallback') {
    return {
      success,
      content,
      mode,
      toolCalls,
      duration: Date.now() - startedAt,
      error
    };
  }

  _hasLangChain() {
    try {
      require.resolve('@langchain/core');
      return true;
    } catch (_) {
      return false;
    }
  }

  _sanitizeInput(text) {
    const value = String(text || '');
    if (!this.transcriptSanitization.enabled) {
      return { text: value.trim(), wasRedacted: false, redactions: [] };
    }

    const rules = [
      { name: 'email', regex: /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, replacement: '[REDACTED_EMAIL]' },
      { name: 'bearer', regex: /\bBearer\s+[A-Za-z0-9\-._~+/]+=*\b/gi, replacement: '[REDACTED_TOKEN]' },
      { name: 'secret_like', regex: /\b(?:sk|rk|pk|ghp|xoxb|AIza)[A-Za-z0-9_-]{8,}\b/g, replacement: '[REDACTED_KEY]' },
      { name: 'card_like', regex: /\b(?:\d[ -]*?){13,16}\b/g, replacement: '[REDACTED_NUMBER]' },
    ];

    let sanitized = value;
    const redactions = [];
    for (const rule of rules) {
      const matches = sanitized.match(rule.regex);
      if (!matches || matches.length === 0) continue;
      sanitized = sanitized.replace(rule.regex, rule.replacement);
      redactions.push({ rule: rule.name, count: matches.length });
    }

    return {
      text: sanitized.trim(),
      wasRedacted: redactions.length > 0,
      redactions,
    };
  }

  _confirmationMessage(plan) {
    if (plan.toolName === 'aiox_command') {
      return `Command requires confirmation. Say: confirm aiox ${plan.params.command}`;
    }
    if (plan.toolName === 'exec_code') {
      const runBody = this._extractRunBody(plan.params);
      return `Command requires confirmation. Say: confirm run ${runBody}`;
    }
    return 'Command requires confirmation before execution.';
  }

  _extractRunBody(params = {}) {
    const cmd = String(params.cmd || '').trim();
    const args = Array.isArray(params.args) ? params.args : [];
    if (cmd === 'sh' && args[0] === '-lc' && typeof args[1] === 'string') {
      return args[1];
    }
    return [cmd, ...args].join(' ').trim();
  }
}

module.exports = {
  FalconAgent
};
