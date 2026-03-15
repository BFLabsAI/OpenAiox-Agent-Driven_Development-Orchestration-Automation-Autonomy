# Story: AIOX CLI Integration

## Story ID
STORY-FALCON-001.12

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Medium (Phase 4)

## Objective
Integrate Falcon Voice with AIOX CLI by creating the `aiox falcon` command that launches the voice assistant.

## Context
Users should be able to start Falcon Voice using the AIOX CLI command `aiox falcon`, making it a natural part of the AIOX ecosystem.

## Requirements

### Falcon CLI Command (`.aiox-core/cli/commands/falcon.js`)
- [ ] `createFalconCommand()` - Create Commander.js command
- [ ] Support options: `--provider`, `--ui`, `--language`, `--wake-word`, `--verbose`
- [ ] Spawn falcon-voice app as child process
- [ ] Handle child process lifecycle
- [ ] Forward signals (SIGINT, SIGTERM)

### Command Definition
```javascript
function createFalconCommand() {
  const command = new Command('falcon');
  command.description('Start Falcon Voice assistant');
  command
    .option('-p, --provider <name>', 'Initial AI provider (claude|codex)', 'claude')
    .option('-u, --ui <type>', 'UI mode (terminal|minimal)', 'terminal')
    .option('-l, --language <code>', 'Language code (pt-BR|en-US)', 'pt-BR')
    .option('-w, --wake-word <phrase>', 'Wake word phrase', 'olá falcon')
    .option('-v, --verbose', 'Enable verbose logging')
    .action(async (options) => {
      await startFalcon(options);
    });
  return command;
}
```

### Subcommands
- [ ] `aiox falcon status` - Check Falcon system status
- [ ] `aiox falcon config` - Show/edit configuration
- [ ] `aiox falcon test-stt` - Test speech-to-text
- [ ] `aiox falcon test-tts` - Test text-to-speech

### AIOX CLI Registration (`.aiox-core/cli/index.js`)
- [ ] Import `createFalconCommand`
- [ ] Add command to program: `program.addCommand(createFalconCommand())`
- [ ] Update help text

### Configuration Integration
- [ ] Add voice section to `core-config.yaml`
- [ ] Support `aiox config` commands for voice settings

### Error Handling
- [x] Falcon app not found
- [x] Dependencies not installed
- [ ] Permission errors
- [x] Graceful error messages

## Acceptance Criteria
- [x] `aiox falcon` launches the voice assistant
- [x] Options are passed correctly to the app
- [x] `aiox falcon --help` shows usage
- [x] `aiox falcon status` checks system status
- [ ] Ctrl+C properly stops Falcon
- [x] Error messages are user-friendly

## File List
- `BF-OS/.aiox-core/cli/commands/falcon.js` (NEW)
- `BF-OS/.aiox-core/cli/index.js` (MODIFY)
- `BF-OS/.aiox-core/core-config.yaml` (MODIFY - add voice section)

## Dependencies
- STORY-FALCON-001.10 (Voice Orchestrator)
- STORY-FALCON-001.11 (Terminal UI)

## Example Usage
```bash
# Start Falcon with defaults
aiox falcon

# Start with specific provider
aiox falcon --provider codex

# Start with custom wake word
aiox falcon --wake-word "hey jarvis"

# Check status
aiox falcon status

# Test speech recognition
aiox falcon test-stt --duration 10

# Test voice output
aiox falcon test-tts --text "Hello, I am Falcon"
```

## Notes
- Ensure proper error handling when falcon-voice app is not installed
- Consider adding `aiox falcon install` for first-time setup
