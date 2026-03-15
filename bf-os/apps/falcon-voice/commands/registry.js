/**
 * Voice Command Registry
 *
 * Defines all voice commands that Falcon can recognize and execute.
 * Supports both Portuguese (PT-BR) and English (EN).
 *
 * @module commands/registry
 */

const VOICE_COMMANDS = {
  // CLI Provider Switching
  switch_claude: {
    patterns: [
      'switch to claude',
      'use claude',
      'claude mode',
      'muda para claude',
      'usar claude',
      'modo claude'
    ],
    category: 'provider',
    description: 'Switch to Claude Code provider',
    handler: 'switchProvider',
    params: { provider: 'claude' }
  },

  switch_codex: {
    patterns: [
      'switch to codex',
      'use codex',
      'codex mode',
      'muda para codex',
      'usar codex',
      'modo codex'
    ],
    category: 'provider',
    description: 'Switch to Codex provider',
    handler: 'switchProvider',
    params: { provider: 'codex' }
  },

  // AIOX System Commands
  workers_list: {
    patterns: [
      'show workers',
      'list workers',
      'what workers are available',
      'mostra os workers',
      'listar workers',
      'quais workers estão disponíveis'
    ],
    category: 'aiox',
    description: 'List all available AIOX workers',
    handler: 'aiosCommand',
    params: { command: 'workers list' }
  },

  status: {
    patterns: [
      "what's the status",
      'give me status',
      'project status',
      'qual o status',
      'status do projeto',
      'me dá o status'
    ],
    category: 'aiox',
    description: 'Get current project status',
    handler: 'aiosCommand',
    params: { command: 'status' }
  },

  run_qa: {
    patterns: [
      'run quality gate',
      'check quality',
      'run qa',
      'roda qa',
      'verificar qualidade',
      'executar quality gate'
    ],
    category: 'aiox',
    description: 'Run quality gate checks',
    handler: 'aiosCommand',
    params: { command: 'qa run' }
  },

  help: {
    patterns: [
      'help me',
      'what can you do',
      'show commands',
      'ajuda',
      'o que você pode fazer',
      'mostrar comandos'
    ],
    category: 'system',
    description: 'Show available commands and help',
    handler: 'showHelp'
  },

  stop: {
    patterns: [
      'stop listening',
      'go to sleep',
      'pare de ouvir',
      'dormir'
    ],
    category: 'system',
    description: 'Return to idle/wake-word-only mode',
    handler: 'goIdle'
  },

  exit: {
    patterns: [
      'goodbye falcon',
      'exit falcon',
      'shutdown',
      'tchau falcon',
      'sair',
      'desligar'
    ],
    category: 'system',
    description: 'Shutdown Falcon voice assistant',
    handler: 'shutdown'
  },

  // Fallback - send to current AI provider
  ask_ai: {
    patterns: ['*'],  // Wildcard - matches everything not caught above
    category: 'ai',
    description: 'Send query to current AI provider',
    handler: 'queryAI'
  }
};

/**
 * Get all command patterns for a specific category
 * @param {string} category - Category to filter by
 * @returns {Object[]} Commands in category
 */
function getCommandsByCategory(category) {
  return Object.entries(VOICE_COMMANDS)
    .filter(([_, cmd]) => cmd.category === category)
    .map(([id, cmd]) => ({ id, ...cmd }));
}

/**
 * Get all unique categories
 * @returns {string[]}
 */
function getCategories() {
  return [...new Set(Object.values(VOICE_COMMANDS).map(cmd => cmd.category))];
}

/**
 * Check if a pattern matches a command
 * @param {string} transcript - Transcribed speech
 * @returns {Object|null} Matched command or null
 */
function matchCommand(transcript) {
  const normalized = transcript.toLowerCase().trim();

  // Skip wake word if present
  const wakeWords = ['olá falcon', 'oi falcon', 'hey falcon', 'falcon'];
  for (const wake of wakeWords) {
    if (normalized.startsWith(wake)) {
      const afterWake = normalized.slice(wake.length).trim();
      if (afterWake) {
        return matchAgainstPatterns(afterWake);
      }
    }
  }

  // Try direct match
  return matchAgainstPatterns(normalized);
}

/**
 * Match transcript against command patterns
 * @param {string} text - Text to match
 * @returns {Object|null}
 */
function matchAgainstPatterns(text) {
  for (const [id, cmd] of Object.entries(VOICE_COMMANDS)) {
    if (cmd.patterns.includes('*') && id !== 'ask_ai') continue;

    for (const pattern of cmd.patterns) {
      if (pattern === '*') continue;

      // Exact match
      if (text === pattern.toLowerCase()) {
        return { id, ...cmd, confidence: 1.0, matchType: 'exact' };
      }

      // Contains match
      if (text.includes(pattern.toLowerCase())) {
        return { id, ...cmd, confidence: 0.8, matchType: 'contains' };
      }
    }
  }

  // Fallback to AI query
  return {
    id: 'ask_ai',
    ...VOICE_COMMANDS.ask_ai,
    confidence: 1.0,
    matchType: 'fallback',
    originalText: text
  };
}

module.exports = {
  VOICE_COMMANDS,
  getCommandsByCategory,
  getCategories,
  matchCommand,
  matchAgainstPatterns
};
