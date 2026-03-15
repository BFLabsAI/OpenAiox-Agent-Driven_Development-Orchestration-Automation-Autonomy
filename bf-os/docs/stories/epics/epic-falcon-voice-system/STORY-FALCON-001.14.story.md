# Story: Codex Bridge

## Story ID
STORY-FALCON-001.14

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Medium (Phase 5)

## Objective
Implement the bridge that allows Falcon to execute prompts via Codex CLI programmatically.

## Context
When users send queries to Codex through Falcon, this bridge handles the actual execution and response retrieval.

## Requirements

### CodexBridge Class (`providers/codex-bridge.js`)
- [ ] `constructor(config)` - Accept bridge configuration
- [ ] `async initialize()` - Verify Codex is available
- [ ] `async execute(prompt, options = {})` - Execute prompt via Codex
- [ ] `async executeStreaming(prompt, onChunk)` - Execute with streaming response
- [ ] `async getStatus()` - Get Codex status
- [ ] `isAvailable()` - Check if Codex is installed

### Configuration Support
```javascript
{
  command: 'codex',
  timeout: 60000,              // 60 second timeout
  model: 'codex',              // Model to use
  maxTokens: 4096,             // Max response tokens
  streaming: true              // Use streaming by default
}
```

### Execution Methods
- [ ] Spawn Codex CLI as child process
- [ ] Pass prompt via stdin or arguments
- [ ] Capture stdout for response
- [ ] Handle stderr for errors
- [ ] Implement timeout handling

### Response Format
```javascript
{
  success: true,
  content: "Response text here...",
  model: "codex",
  usage: {
    inputTokens: 150,
    outputTokens: 200
  },
  duration: 2345              // ms
}
```

### Streaming Support
- [ ] Parse streaming chunks
- [ ] Call `onChunk` callback for each chunk
- [ ] Handle stream errors
- [ ] Support cancellation

### Context Handling
- [ ] Support conversation context
- [ ] Support file attachments
- [ ] Support system prompts

### Error Handling
- [ ] Codex not installed
- [ ] Authentication errors
- [ ] Rate limit errors
- [ ] Timeout errors
- [ ] Network errors

## Acceptance Criteria
- [x] `execute(prompt)` returns Codex's response
- [x] Streaming works with chunk callbacks
- [x] Errors are handled and reported
- [x] Timeout is respected
- [x] Response format is consistent
- [ ] Works with conversation context

## File List
- `BF-OS/apps/falcon-voice/providers/codex-bridge.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)
- Codex CLI installed

## Example Usage
```javascript
const { CodexBridge } = require('./providers/codex-bridge');

const bridge = new CodexBridge({
  timeout: 60000
});

// Check availability
if (!await bridge.isAvailable()) {
  console.error('Codex not installed');
  return;
}

// Execute prompt
const response = await bridge.execute('Create a Python function for sorting');
console.log(response.content);

// Streaming
await bridge.executeStreaming('Explain decorators in Python', (chunk) => {
  process.stdout.write(chunk);
});

// Check status
const status = await bridge.getStatus();
console.log(status); // { available: true, version: '1.0.0' }
```

## Notes
- Codex CLI must be installed and authenticated
- Interface should match ClaudeBridge for consistency
- Consider implementing a common ProviderBridge interface
