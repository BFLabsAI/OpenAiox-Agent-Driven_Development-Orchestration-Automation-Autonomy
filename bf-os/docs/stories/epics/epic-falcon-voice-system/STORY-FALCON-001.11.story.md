# Story: Terminal UI

## Story ID
STORY-FALCON-001.11

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Medium (Phase 4)

## Objective
Implement a terminal-based user interface using blessed that provides visual feedback and conversation history.

## Context
The terminal UI provides users with visual feedback about Falcon's state, shows conversation history, and displays status information.

## Requirements

### TerminalUI Class (`ui/terminal.js`)
- [ ] `constructor(config)` - Accept UI configuration
- [ ] `init()` - Initialize blessed screen and components
- [ ] `render()` - Render the UI
- [ ] `destroy()` - Clean up and close UI
- [ ] `updateStatus(status)` - Update status display
- [ ] `addMessage(role, text)` - Add message to conversation
- [ ] `setState(state)` - Update visual state indicator
- [ ] `showError(error)` - Display error message
- [ ] `clearConversation()` - Clear conversation history

### UI Layout
```
┌─────────────────────────────────────────────────────┐
│  🎙️  FALCON - AIOX Voice Assistant                 │
│  ─────────────────────────────────────────────────  │
│  Provider: Claude Code  │  Status: ● Listening     │
│  ─────────────────────────────────────────────────  │
│                                                     │
│  [Falcon]: Olá! Eu sou o Falcon, seu assistente.  │
│           Como posso ajudar?                       │
│                                                     │
│  [You]: Olá Falcon, switch to Codex               │
│                                                     │
│  [Falcon]: Mudando para Codex. O que você         │
│           precisa?                                 │
│                                                     │
│  [You]: Create a new React component              │
│                                                     │
│  [Falcon]: Vou criar um novo componente React...  │
│                                                     │
├─────────────────────────────────────────────────────┤
│  [Ctrl+C] Exit  │  [Space] Push-to-talk            │
└─────────────────────────────────────────────────────┘
```

### Components
- [ ] Header bar with title and status
- [ ] Status panel (provider, state, latency)
- [ ] Conversation log (scrollable)
- [ ] Footer with controls

### Status Indicators
```javascript
const STATUS_COLORS = {
  idle: 'gray',
  listening: 'green',
  processing: 'yellow',
  speaking: 'blue',
  error: 'red'
};

const STATUS_ICONS = {
  idle: '○',
  listening: '●',
  processing: '◐',
  speaking: '◑',
  error: '✗'
};
```

### Visual Feedback
- [ ] Animated listening indicator
- [ ] Processing spinner
- [ ] Color-coded messages (user vs assistant)
- [ ] Error highlighting
- [ ] Wake word detection flash

### Keyboard Controls
- [ ] `Ctrl+C` - Exit
- [ ] `Space` - Push-to-talk (optional)
- [ ] `Ctrl+L` - Clear conversation
- [ ] `Ctrl+S` - Switch provider

### Accessibility
- [ ] High contrast mode
- [ ] Large text option
- [ ] Screen reader friendly output

## Acceptance Criteria
- [x] UI renders correctly in terminal
- [x] Status updates are reflected immediately
- [ ] Conversation history is scrollable
- [ ] Keyboard controls work
- [x] UI cleans up on exit
- [ ] Works in various terminal sizes
- [ ] Color scheme is readable

## File List
- `BF-OS/apps/falcon-voice/ui/terminal.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)

## Example Usage
```javascript
const { TerminalUI } = require('./ui/terminal');

const ui = new TerminalUI(config);

ui.init();

ui.setState('listening');
ui.updateStatus({ provider: 'Claude Code', latency: '245ms' });

ui.addMessage('assistant', 'Olá! Como posso ajudar?');
ui.addMessage('user', 'Switch to Codex');
ui.addMessage('assistant', 'Mudando para Codex...');

ui.showError('Microphone not found');

// Cleanup
ui.destroy();
```

## Notes
- blessed is used for terminal UI
- May need alternative for Windows terminals
- Consider adding minimal mode for small terminals
