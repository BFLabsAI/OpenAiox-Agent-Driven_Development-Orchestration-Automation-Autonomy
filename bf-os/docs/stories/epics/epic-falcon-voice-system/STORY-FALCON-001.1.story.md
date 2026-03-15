# Story: App Structure & Configuration

## Story ID
STORY-FALCON-001.1

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Foundation)

## Objective
Create the foundational structure for the Falcon Voice app including directory layout, package.json with all dependencies, configuration loader, and environment setup.

## Context
This is the foundation story for the entire Falcon Voice System. All other stories depend on this structure being in place.

## Requirements

### Directory Structure
- [ ] Create `BF-OS/apps/falcon-voice/` directory structure
- [ ] Create subdirectories: `config/`, `stt/`, `tts/`, `audio/`, `agent/`, `commands/`, `providers/`, `ui/`, `credentials/`

### Package Configuration
- [ ] `package.json` with all required dependencies:
  - `@google-cloud/speech`: ^6.0.0
  - `@google-cloud/text-to-speech`: ^5.0.0
  - `@langchain/core`: ^0.2.0
  - `@langchain/community`: ^0.2.0
  - `@langchain/openai`: ^0.2.0
  - `langchain`: ^0.2.0
  - `blessed`: ^0.1.81
  - `mic`: ^2.1.2
  - `speaker`: ^0.5.4
  - `ws`: ^8.14.0
  - `chalk`: ^4.1.2
  - `commander`: ^12.1.0
  - `js-yaml`: ^4.1.0

### Configuration Loader (`config/loader.js`)
- [ ] `loadConfig()` - Load config from multiple sources (file, env, defaults)
- [ ] `validateConfig(config)` - Validate configuration, return `{ valid, errors }`
- [ ] `getDefaultConfig()` - Return default configuration object
- [ ] Merge with AIOX core-config.yaml

### Default Configuration
```yaml
voice:
  enabled: true
  wake_word: "olá falcon"
  wake_word_variations:
    - "olá falcon"
    - "oi falcon"
    - "hey falcon"
  stt:
    provider: "google_cloud"
    model: "chirp_2"
    language: "pt-BR"
    encoding: "LINEAR16"
    sample_rate: 16000
    enable_automatic_punctuation: true
    streaming_config:
      interim_results: true
      single_utterance: false
  tts:
    provider: "google_cloud"
    voice:
      language_code: "pt-BR"
      name: "pt-BR-Neural2-B"
      ssml_gender: "MALE"
    audio_encoding: "LINEAR16"
    speaking_rate: 1.0
    pitch: 0.0
  agent:
    memory:
      type: "buffer"
      max_tokens: 4000
    planning:
      type: "react"
      max_iterations: 5
      verbose: true
  audio:
    input_device: "default"
    output_device: "default"
    sample_rate: 16000
  behavior:
    continuous_listening: true
    interrupt_on_speech: true
    silence_timeout: 2000
```

### Entry Point (`index.js`)
- [ ] CLI program with Commander.js
- [ ] Commands: `falcon`, `falcon status`, `falcon config`, `falcon test-stt`, `falcon test-tts`
- [ ] Options: `--provider`, `--ui`, `--language`, `--wake-word`, `--verbose`
- [ ] Credential checking logic
- [ ] Graceful shutdown handling

## Acceptance Criteria
- [x] All directories created
- [ ] `npm install` completes without errors
- [x] `node index.js --help` shows available commands
- [x] `node index.js status` runs without errors
- [x] Configuration loads from file, env, and defaults
- [x] Invalid configuration is detected and reported

## File List
- `BF-OS/apps/falcon-voice/package.json` ✅
- `BF-OS/apps/falcon-voice/index.js` ✅
- `BF-OS/apps/falcon-voice/config/loader.js`
- `BF-OS/apps/falcon-voice/.env.example`

## Dependencies
None (foundation story)

## Notes
- Entry point and package.json already created
- Focus on config/loader.js implementation
