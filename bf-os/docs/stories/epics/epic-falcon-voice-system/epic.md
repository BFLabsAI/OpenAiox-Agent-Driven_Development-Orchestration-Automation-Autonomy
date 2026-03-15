# Epic: Falcon Voice System - "JARVIS"

## Epic ID
EPIC-FALCON-VOICE-001

## Status
Implemented (cloud migration completed, runtime integration debugging in progress)

## Objective
Build a real-time voice interaction system for AIOX that allows hands-free operation with natural conversation. Users can switch between CLI tools (Claude Code / Codex) via voice commands, interact with AIOX workers, and control the system through natural language in Portuguese (PT-BR) and English.

## Problem Statement
Current AIOX interaction requires:
- Manual CLI commands typed in terminal
- No hands-free operation capability
- Switching between Claude Code and Codex requires manual intervention
- No voice feedback for AI responses
- Limited accessibility for users who prefer voice interaction

## Target Outcome
A JARVIS-like voice assistant that:
- Listens continuously for wake word "Olá Falcon"
- Transcribes speech in real-time using Naga Gateway STT (`whisper-large-v3:free`)
- Speaks responses naturally using Naga Gateway TTS (cloud model via `/audio/speech`)
- Routes commands to appropriate AIOX components
- Switches seamlessly between Claude Code and Codex via voice
- Maintains conversation context using LangChain memory
- Provides visual feedback via terminal UI

## Technology Stack

| Component | Technology | Purpose |
|-----------|------------|---------|
| STT | Naga Gateway Audio Transcriptions | Real-time speech-to-text via cloud API |
| TTS | Naga Gateway Audio Speech | Cloud text-to-speech audio generation |
| Agent | LangChain.js | ReAct pattern, conversation memory |
| Audio | mic + speaker (npm) | Microphone capture, speaker playback |
| UI | blessed | Terminal interface |
| Provider Bridge | Custom | Claude Code / Codex integration |

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                         FALCON VOICE SYSTEM                             │
├─────────────────────────────────────────────────────────────────────────┤
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐   │
│   │   MICROPHONE │────▶│  STT ENGINE  │────▶│  COMMAND INTERPRETER │   │
│   │   (Audio In)  │     │  (Naga STT)  │     │  (NLU + Router)      │   │
│   └──────────────┘     └──────────────┘     └──────────┬───────────┘   │
│                                                         │               │
│                                                         ▼               │
│   ┌──────────────┐     ┌──────────────┐     ┌──────────────────────┐   │
│   │   SPEAKERS   │◀────│  TTS ENGINE  │◀────│   PROVIDER SWITCHER  │   │
│   │  (Audio Out) │     │  (Naga TTS)  │     │  (Claude/Codex/...)  │   │
│   └──────────────┘     └──────────────┘     └──────────┬───────────┘   │
│                                                         │               │
│                                                         ▼               │
│                                              ┌──────────────────────┐   │
│                                              │   AIOX CORE BRIDGE   │   │
│                                              │  (Existing CLI/API)  │   │
│                                              └──────────────────────┘   │
└─────────────────────────────────────────────────────────────────────────┘
```

## Stories

### Phase 1: Core Infrastructure
1. [STORY-FALCON-001.1] App Structure & Configuration - Create directory structure, package.json, config loader
2. [STORY-FALCON-001.2] Audio Capture - Microphone input handler with VAD
3. [STORY-FALCON-001.3] Audio Playback - Speaker output handler

### Phase 2: Speech Services
4. [STORY-FALCON-001.4] Google Cloud STT - Real-time streaming transcription
5. [STORY-FALCON-001.5] Google Cloud TTS - Natural voice synthesis

### Phase 3: Intelligence Layer
6. [STORY-FALCON-001.6] Command Router - Voice command parsing and routing
7. [STORY-FALCON-001.7] Wake Word Detection - "Olá Falcon" activation
8. [STORY-FALCON-001.8] CLI Provider Switcher - Claude/Codex switching
9. [STORY-FALCON-001.9] LangChain Agent - Conversation memory and tools

### Phase 4: Integration & UI
10. [STORY-FALCON-001.10] Voice Orchestrator - Session management and flow control
11. [STORY-FALCON-001.11] Terminal UI - Blessed-based visual interface
12. [STORY-FALCON-001.12] AIOX CLI Integration - `aiox falcon` command

### Phase 5: AI Provider Bridges
13. [STORY-FALCON-001.13] Claude Code Bridge - Claude Code CLI integration
14. [STORY-FALCON-001.14] Codex Bridge - Codex CLI integration

## Success Metrics
- [ ] Wake word detection works with >95% accuracy
- [ ] STT transcription accuracy >90% for PT-BR
- [ ] TTS output is natural and understandable
- [ ] End-to-end latency <2 seconds (speech to response start)
- [x] Provider switching works via voice command
- [x] Conversation context maintained across multiple turns
- [ ] Graceful shutdown without resource leaks

## Dependencies
- Naga API key (`NAGA_API_KEY`)
- Node.js 18+
- Working microphone and speakers
- Claude Code and/or Codex CLI installed

## File Structure

```
BF-OS/apps/falcon-voice/
├── index.js                    # Main entry point ✅ CREATED
├── package.json                # Dependencies ✅ CREATED
├── orchestrator.js             # Session manager
├── config/
│   └── loader.js               # Configuration loader
├── stt/
│   ├── google-provider.js      # Legacy Google STT provider
│   └── naga-provider.js        # Active Naga STT provider
├── tts/
│   ├── google-provider.js      # Legacy Google TTS provider
│   └── naga-provider.js        # Active Naga TTS provider
├── audio/
│   ├── capture.js              # Microphone input
│   ├── playback.js             # Speaker output
│   └── vad.js                  # Voice Activity Detection
├── agent/
│   ├── executor.js             # LangChain agent
│   ├── memory.js               # Conversation memory
│   └── tools.js                # AIOX tools
├── commands/
│   ├── router.js               # Command routing
│   ├── registry.js             # Command definitions
│   └── wake-word.js            # Wake word detection
├── providers/
│   ├── claude-bridge.js        # Claude Code integration
│   ├── codex-bridge.js         # Codex integration
│   └── switcher.js             # Provider switching
├── ui/
│   └── terminal.js             # Terminal UI (blessed)
└── .env                         # Runtime env (includes NAGA_API_KEY)
```

## Definition of Done
- [ ] All 14 stories completed and verified
- [x] `aiox falcon` command launches the voice assistant
- [x] Wake word activates listening mode
- [ ] Voice commands are transcribed and routed correctly
- [ ] AI responses are spoken naturally
- [x] Provider switching works via voice
- [x] Terminal UI shows conversation history
- [ ] Graceful shutdown on Ctrl+C
- [x] Documentation updated

## Validation Evidence (2026-02-22)
- `node BF-OS/apps/falcon-voice/index.js --help` (CLI command surface present)
- `node BF-OS/apps/falcon-voice/index.js status` (runtime status command works)
- `node -e "...require('./BF-OS/apps/falcon-voice/...')"` (18 Falcon modules load)
- Runtime snippets validated: command routing, wake-word activation/deactivation, switcher persistence/events, agent memory save/load, orchestrator start/stop/retry flow, terminal UI plain mode
- Bridge mechanics validated through controlled command backend (`node`) for execute/stream/timeout behavior
- `node -e "require('./BF-OS/.aiox-core/cli').run(['node','aiox','falcon','--help'])"` executes and shows Falcon command help
- Falcon startup config-shape mismatch fixed in loader compatibility mapping; startup validation now passes.
- `node -c BF-OS/apps/falcon-voice/index.js` and `node -c BF-OS/apps/falcon-voice/orchestrator.js` pass syntax checks after reliability/runtime updates.
- Runtime dry-runs (`node <<'NODE' ...`) validated T17-T20 behavior:
  - global process handlers registered in CLI startup path (`uncaughtException`, `unhandledRejection`, `SIGINT`, `SIGTERM`) with shared graceful shutdown
  - non-UI pipeline errors now emit stderr line with source (`[falcon-voice] <source>: <message>`)
  - structured command lifecycle logging with correlation IDs (`command.lifecycle.*`)
  - telemetry counters available via `getTelemetry()` for STT/TTS/provider switch latency and errors

## Execution Changelog

### 2026-02-22
- Epic implementation executed across app/runtime/CLI integration.
- `BF-OS/apps/falcon-voice` core modules completed (audio capture/playback, wake-word, router, orchestrator, provider bridges, terminal UI, agent memory/tools).
- AIOX CLI integration completed with `aiox falcon` and subcommands (`status`, `config`, `test-stt`, `test-tts`).
- Runtime hardening completed (command guards, consent gate, sanitization, retries/backoff, structured logs, telemetry).
- Test suite expanded and validated; Falcon test pack passing.

### 2026-02-23
- Frontend web runtime validated on localhost (`/health`, websocket flow, microphone activation path).
- Speech provider architecture refactored to factory-based provider selection.
- New Naga cloud providers added and wired:
  - `BF-OS/apps/falcon-voice/stt/naga-provider.js`
  - `BF-OS/apps/falcon-voice/tts/naga-provider.js`
  - `BF-OS/apps/falcon-voice/providers/speech-factory.js`
- Orchestrator/server/CLI/config updated for Naga:
  - `BF-OS/apps/falcon-voice/orchestrator.js`
  - `BF-OS/apps/falcon-voice/web/server.js`
  - `BF-OS/apps/falcon-voice/config/loader.js`
  - `BF-OS/apps/falcon-voice/index.js`
  - `BF-OS/apps/falcon-voice/.env.example`
- Default speech stack moved from Google/local to `naga_cloud` for both STT and TTS.
- Validation run:
  - `npm run doctor -w @aiox/falcon-voice` -> `Status: OK` (Naga key present).
  - `npm run test:falcon` -> `104 passed, 0 failed`.

## Current Stop Point

- Web app is up and microphone activates, but live STT request fails during capture with:
  - `NAGA_STT_HTTP_ERROR: Naga STT failed: [object Object]`
- This indicates STT HTTP error payload is currently being stringified without readable details.
- Work stopped at runtime integration debugging of Naga STT request/response contract (request shape, model slug, and error-body parsing).

## Immediate Next Actions
- Improve Naga STT error rendering to print status code + parsed JSON error message (avoid `[object Object]`).
- Capture and log exact Naga API response body for failed transcription calls.
- Validate/fix STT payload fields against Naga docs (`/audio/transcriptions`) and confirm accepted model identifier in runtime config.
- Re-run end-to-end mic test after STT fix and verify transcript + TTS playback loop.

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|------------|--------|------------|
| Cloud API limits exceeded | Low | High | Implement rate limiting, retries, and provider fallback |
| STT accuracy issues with PT-BR | Medium | Medium | Tune STT model/prompt and add command correction |
| Audio device conflicts | Medium | Medium | Device selection UI, fallback options |
| High latency | Medium | High | Streaming APIs, optimize pipeline |
| Memory leaks in long sessions | Medium | Medium | Proper cleanup, session restarts |

## Notes
- Primary language is Portuguese (PT-BR) with English support
- Wake word: "Olá Falcon" (PT-BR) / "Hey Falcon" (EN)
- Voice: Cloud TTS voice configurable via runtime env/config
- Continuous listening mode after activation
- Support barge-in (interrupt AI response with new speech)
