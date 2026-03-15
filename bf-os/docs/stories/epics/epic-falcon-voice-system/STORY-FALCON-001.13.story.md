# Story: Claude Code Bridge

## Story ID
STORY-FALCON-001.13

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Medium (Phase 5)

## Objective
Implement the bridge that allows Falcon to execute prompts via Claude Code CLI programmatically.

## Context
When users send queries to Claude through Falcon, this bridge handles the actual execution and response retrieval.

## Requirements

### ClaudeBridge Class (`providers/claude-bridge.js`)
- [ ] `constructor(config)` - Accept bridge configuration
- [ ] `async initialize()` - Verify Claude Code is available
- [ ] `async execute(prompt, options = {})` - Execute prompt via Claude Code
- [ ] `async executeStreaming(prompt, onChunk)` - Execute with streaming response
- [ ] `async getStatus()` - Get Claude Code status
- [ ] `isAvailable()` - Check if Claude Code is installed

### Configuration Support
```javascript
{
  command: 'claude',
  timeout: 60000,              // 60 second timeout
  model: 'claude-sonnet-4',    // Model to use
  maxTokens: 4096,             // Max response tokens
  streaming: true              // Use streaming by default
}
```

### Execution Methods
- [ ] Spawn Claude Code CLI as child process
- [ ] Pass prompt via stdin or arguments
- [ ] Capture stdout for response
- [ ] Handle stderr for errors
- [ ] Implement timeout handling

### Response Format
```javascript
{
  success: true,
  content: "Response text here...",
  model: "claude-sonnet-4",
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
- [ ] Claude Code not installed
- [ ] Authentication errors
- [ ] Rate limit errors
- [ ] Timeout errors
- [ ] Network errors

## Acceptance Criteria
- [x] `execute(prompt)` returns Claude's response
- [x] Streaming works with chunk callbacks
- [x] Errors are handled and reported
- [x] Timeout is respected
- [x] Response format is consistent
- [ ] Works with conversation context

## File List
- `BF-OS/apps/falcon-voice/providers/claude-bridge.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)
- Claude Code CLI installed

## Example Usage
```javascript
const { ClaudeBridge } = require('./providers/claude-bridge');

const bridge = new ClaudeBridge({
  model: 'claude-sonnet-4',
  timeout: 60000
});

// Check availability
if (!await bridge.isAvailable()) {
  console.error('Claude Code not installed');
  return;
}

// Execute prompt
const response = await bridge.execute('Create a React component for a button');
console.log(response.content);

// Streaming
await bridge.executeStreaming('Explain async/await', (chunk) => {
  process.stdout.write(chunk);
});

// Check status
const status = await bridge.getStatus();
console.log(status); // { available: true, version: '1.0.0' }
```

## Notes
- Claude Code CLI must be installed and authenticated
- Consider caching responses for repeated queries
- May need to handle different Claude Code versions
