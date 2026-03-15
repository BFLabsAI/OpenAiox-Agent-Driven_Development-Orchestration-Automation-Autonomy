# Story: Voice Orchestrator

## Story ID
STORY-FALCON-001.10

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Phase 4)

## Objective
Implement the main orchestrator that coordinates all voice system components and manages the voice session lifecycle.

## Context
The orchestrator is the central coordinator that ties together STT, TTS, agent, commands, and UI into a cohesive voice experience.

## Requirements

### VoiceOrchestrator Class (`orchestrator.js`)
- [ ] `constructor(config, ui)` - Accept configuration and UI instance
- [ ] `async start()` - Initialize and start voice session
- [ ] `async stop()` - Gracefully stop voice session
- [ ] `async processTranscript(text)` - Process recognized speech
- [ ] `async speak(text)` - Speak response via TTS
- [ ] `async executeCommand(route)` - Execute routed command
- [ ] `getState()` - Return current session state

### Session States
```javascript
const STATES = {
  IDLE: 'idle',               // Waiting for wake word
  LISTENING: 'listening',     // Listening for command
  PROCESSING: 'processing',   // Processing command
  SPEAKING: 'speaking',       // Speaking response
  ERROR: 'error'              // Error state
};
```

### Component Coordination
- [ ] Initialize STT, TTS, Agent, Router, WakeWord
- [ ] Pipe audio capture to STT
- [ ] Route STT results to appropriate handler
- [ ] Send responses to TTS
- [ ] Pipe TTS output to playback
- [ ] Update UI with state changes

### Session Flow
```
1. Start → IDLE state
2. Wait for wake word
3. Wake word detected → LISTENING state
4. Capture and transcribe speech
5. Route command
6. PROCESSING state
7. Execute command or query AI
8. SPEAKING state
9. Speak response
10. Return to LISTENING or IDLE
```

### Interrupt Handling (Barge-in)
- [ ] Detect speech during TTS playback
- [ ] Stop TTS immediately
- [ ] Process new speech
- [ ] Update UI to show interruption

### Error Recovery
- [ ] STT errors → Retry with backoff
- [ ] TTS errors → Log and continue
- [ ] Agent errors → Fallback response
- [ ] Network errors → Reconnect

### State Transitions
- [ ] Emit state change events
- [ ] Update UI on state change
- [ ] Log state transitions for debugging

## Acceptance Criteria
- [x] Session starts and stops cleanly
- [x] Wake word triggers listening mode
- [x] Commands are processed and executed
- [ ] Responses are spoken via TTS
- [x] State transitions are correct
- [x] Interrupt handling works
- [x] Errors are recovered gracefully
- [x] Resources are cleaned up on stop

## File List
- `BF-OS/apps/falcon-voice/orchestrator.js`

## Dependencies
- All previous stories (STORY-FALCON-001.1 through 001.9)

## Example Usage
```javascript
const { VoiceOrchestrator } = require('./orchestrator');
const { TerminalUI } = require('./ui/terminal');

const config = await loadConfig();
const ui = new TerminalUI(config);
const orchestrator = new VoiceOrchestrator(config, ui);

orchestrator.on('stateChange', (from, to) => {
  console.log(`State: ${from} → ${to}`);
});

orchestrator.on('command', (route) => {
  console.log('Command:', route);
});

await orchestrator.start();

// Later...
await orchestrator.stop();
```

## Notes
- This is the integration point for all components
- Must handle graceful shutdown properly
- Consider implementing session persistence
