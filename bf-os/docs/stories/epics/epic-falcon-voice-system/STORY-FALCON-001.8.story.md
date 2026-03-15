# Story: CLI Provider Switcher

## Story ID
STORY-FALCON-001.8

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
High (Phase 3)

## Objective
Implement the logic to switch between AI CLI providers (Claude Code and Codex) via voice commands.

## Context
Users need to switch between Claude Code and Codex based on their needs. This component manages the current provider state and handles switching.

## Requirements

### CLISwitcher Class (`providers/switcher.js`)
- [ ] `constructor(config)` - Accept provider configuration
- [ ] `getCurrentProvider()` - Return current active provider
- [ ] `async switch(provider)` - Switch to specified provider
- [ ] `detectCommand(transcript)` - Detect switch command in transcript
- [ ] `getProviders()` - Return list of available providers
- [ ] `isProviderAvailable(provider)` - Check if provider is installed

### Provider Configuration
```javascript
const CLI_PROVIDERS = {
  'claude': {
    command: 'claude',
    displayName: 'Claude Code',
    activationPhrases: [
      'switch to claude',
      'use claude',
      'claude mode',
      'muda para claude',
      'usar claude'
    ],
    config: { model: 'claude-sonnet-4' }
  },
  'codex': {
    command: 'codex',
    displayName: 'Codex',
    activationPhrases: [
      'switch to codex',
      'use codex',
      'codex mode',
      'muda para codex',
      'usar codex'
    ],
    config: { model: 'codex' }
  }
};
```

### State Management
- [ ] `currentProvider` - Currently active provider
- [ ] `providerHistory` - Recent provider switches
- [ ] `switchTimestamp` - When last switch occurred

### Events
- [ ] `on('switched', (from, to))` - Provider switched
- [ ] `on('switch_failed', (provider, error))` - Switch failed

### AIOX Configuration Integration
- [ ] Read current provider from `.aiox-core/core-config.yaml`
- [ ] Update `ide.selected` when switching
- [ ] Persist preference across sessions

## Acceptance Criteria
- [x] `switch('claude')` changes current provider to Claude
- [x] `switch('codex')` changes current provider to Codex
- [x] "switch to claude" in transcript triggers switch
- [x] "muda para codex" triggers switch (PT-BR)
- [x] Current provider is persisted in configuration
- [x] Events are emitted on switch
- [x] Invalid provider names are rejected gracefully

## File List
- `BF-OS/apps/falcon-voice/providers/switcher.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)

## Example Usage
```javascript
const { CLISwitcher } = require('./providers/switcher');

const switcher = new CLISwitcher(config);

switcher.on('switched', (from, to) => {
  console.log(`Switched from ${from} to ${to}`);
});

// Manual switch
await switcher.switch('codex');

// Detect from transcript
const command = switcher.detectCommand("olá falcon switch to claude");
if (command) {
  await switcher.switch(command.provider);
}

// Get current
console.log(switcher.getCurrentProvider()); // 'claude'
```

## Notes
- Provider availability should be checked before switching
- Consider adding more providers in future (Gemini, etc.)
- May need to handle provider-specific initialization
