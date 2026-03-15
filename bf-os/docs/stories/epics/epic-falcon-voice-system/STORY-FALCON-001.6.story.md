# Story: Command Router

## Story ID
STORY-FALCON-001.6

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
High (Phase 3)

## Objective
Implement natural language command parsing and routing to determine the appropriate action for transcribed speech.

## Context
The command router analyzes transcribed text and determines whether it's a system command, provider switch, or general AI query.

## Requirements

### CommandRouter Class (`commands/router.js`)
- [ ] `constructor(config, registry)` - Accept configuration and command registry
- [ ] `route(transcript)` - Parse transcript and return route decision
- [ ] `addCommand(id, patterns, handler)` - Register new command
- [ ] `removeCommand(id)` - Remove command
- [ ] `listCommands()` - Return all registered commands

### Route Decision Format
```javascript
{
  type: 'command' | 'switch_provider' | 'ai_query',
  action: 'switch_claude' | 'switch_codex' | 'workers_list' | 'status' | ...,
  params: { provider: 'claude' },  // Optional params
  confidence: 0.95,
  originalText: "olá falcon switch to claude"
}
```

### Command Types
1. **System Commands** - AIOX operations (workers, status, QA)
2. **Provider Switches** - Switch between Claude/Codex
3. **AI Queries** - General questions sent to current AI provider

### Pattern Matching
- [ ] Support exact phrase matching
- [ ] Support fuzzy matching for variations
- [ ] Support multilingual patterns (PT-BR + EN)
- [ ] Confidence scoring for ambiguous matches

### Command Registry Integration
- [ ] Load commands from `commands/registry.js`
- [ ] Support dynamic command registration
- [ ] Support command aliases

## Acceptance Criteria
- [x] "switch to claude" routes to provider switch
- [x] "muda para codex" routes to provider switch (PT-BR)
- [x] "show workers" routes to system command
- [x] "qual o status" routes to status command (PT-BR)
- [x] General questions route to AI query
- [x] Ambiguous commands return with lower confidence
- [x] Commands can be added/removed dynamically

## File List
- `BF-OS/apps/falcon-voice/commands/router.js`

## Dependencies
- STORY-FALCON-001.7 (Wake Word Detection)
- STORY-FALCON-001.8 (CLI Provider Switcher)

## Example Usage
```javascript
const { CommandRouter } = require('./commands/router');
const { VOICE_COMMANDS } = require('./commands/registry');

const router = new CommandRouter(config, VOICE_COMMANDS);

// Route transcribed speech
const decision = router.route("olá falcon switch to codex");
// Returns: { type: 'switch_provider', action: 'switch_codex', params: { provider: 'codex' } }

const decision2 = router.route("what's the weather today");
// Returns: { type: 'ai_query', originalText: "what's the weather today" }

const decision3 = router.route("mostra os workers");
// Returns: { type: 'command', action: 'workers_list' }
```

## Notes
- Consider using NLP library for better intent detection
- Could integrate with Dialogflow/NLU services for complex cases
- Keep simple pattern matching as default for reliability
