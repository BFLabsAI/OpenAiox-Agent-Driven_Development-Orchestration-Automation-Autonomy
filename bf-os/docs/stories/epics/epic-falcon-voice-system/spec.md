# Spec: Falcon Voice System (JARVIS)

> **Epic ID:** EPIC-FALCON-VOICE-001
> **Workflow:** brownfield-fullstack
> **Generated:** 2026-02-22
> **Status:** Executed (partial validation)

## 1. Overview
Falcon Voice adds hands-free voice interaction to AIOX, with wake-word activation, STT/TTS pipeline, command routing, provider switching (Claude/Codex), and AIOX CLI integration.

## 2. Goals
- Provide wake-word driven interaction (`olá falcon` / `hey falcon`).
- Support command routing for AIOX operations and provider switching.
- Support AI query execution via Claude/Codex bridges with fallback agent execution.
- Integrate as `aiox falcon` CLI command with subcommands.

## 3. Scope Delivered
- App foundation and config loader with default + env + core-config merge.
- Audio capture and playback components with queue, interruption, and fallbacks.
- Google STT/TTS providers with initialization, operation, and fallback behavior.
- Wake-word detector and command router (PT-BR + EN).
- Provider switcher with core-config persistence.
- Claude/Codex provider bridges.
- Falcon agent + memory + tools layer.
- Voice orchestrator session lifecycle and state machine.
- Terminal UI (blessed when available, plain fallback).
- AIOX CLI integration (`aiox falcon`, status/config/test-stt/test-tts).

## 4. Architecture Summary
- `audio/*` handles microphone/speaker streams.
- `stt/*` transcribes incoming audio.
- `commands/wake-word.js` controls activation.
- `commands/router.js` maps transcript to structured route.
- `providers/*` executes provider-specific prompts and switching.
- `agent/*` provides fallback intelligence/tools.
- `orchestrator.js` coordinates state transitions and component lifecycles.
- `.aiox-core/cli/commands/falcon.js` exposes app in AIOX CLI.

## 5. Files Created/Modified
### New
- `apps/falcon-voice/config/loader.js`
- `apps/falcon-voice/.env.example`
- `apps/falcon-voice/audio/capture.js`
- `apps/falcon-voice/audio/playback.js`
- `apps/falcon-voice/stt/google-provider.js`
- `apps/falcon-voice/tts/google-provider.js`
- `apps/falcon-voice/commands/wake-word.js`
- `apps/falcon-voice/commands/router.js`
- `apps/falcon-voice/providers/switcher.js`
- `apps/falcon-voice/providers/claude-bridge.js`
- `apps/falcon-voice/providers/codex-bridge.js`
- `apps/falcon-voice/agent/memory.js`
- `apps/falcon-voice/agent/tools.js`
- `apps/falcon-voice/agent/executor.js`
- `apps/falcon-voice/orchestrator.js`
- `apps/falcon-voice/ui/terminal.js`
- `apps/falcon-voice/bin/falcon.js`
- `.aiox-core/cli/commands/falcon.js`

### Modified
- `apps/falcon-voice/index.js`
- `.aiox-core/cli/index.js`
- `.aiox-core/core-config.yaml`

## 6. Validation Performed
- Module load check passed for 18 Falcon modules (`audio/*`, `stt/*`, `tts/*`, `commands/*`, `providers/*`, `agent/*`, `orchestrator`, `ui`, `config`, `bin`, `index`).
- `node BF-OS/apps/falcon-voice/index.js --help` passed.
- `node BF-OS/apps/falcon-voice/index.js status` passed.
- Config loader checks passed:
  - default/core/env merge returns expected values
  - invalid config is rejected by `validateConfig()`
- Runtime behavior snippets passed:
  - `AudioCapture` start/stop with emitted chunks
  - `AudioPlayback` queue and stop behavior
  - `CommandRouter` routing for PT-BR/EN + ambiguous confidence reduction
  - `WakeWordDetector` activation/deactivation/event emission
  - `CLISwitcher` detect/switch/persist/events against temp config file
  - `FalconAgent` invoke + memory save/load
  - `VoiceOrchestrator` start/stop/processTranscript/retry flow (STT/TTS disabled mode)
  - `TerminalUI` init/update/addMessage/destroy in plain output mode
  - Claude/Codex bridge execute/stream/timeout behavior validated via controlled backend command (`node`)
- Falcon CLI command factory check passed:
  - `createFalconCommand()` builds command with subcommands `status`, `config`, `test-stt`, `test-tts`

## 7. Known Limitations
- End-to-end live audio + cloud STT/TTS requires credentials and native runtime dependencies present on host.
- No validated evidence yet for production targets:
  - wake-word false positive rate
  - STT PT-BR accuracy threshold
  - TTS naturalness and latency targets
  - cross-platform audio behavior (macOS/Linux/Windows matrix)
