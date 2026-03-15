# Falcon Voice Production Backlog

## P0 Security & Control
- T01: Add explicit cloud-consent gate before enabling STT/TTS/provider calls (`apps/falcon-voice/index.js`, `apps/falcon-voice/config/loader.js`, docs). ✅ 2026-02-22
- T02: Add transcript redaction/sanitization hook before memory/provider forwarding (`apps/falcon-voice/orchestrator.js`, `apps/falcon-voice/agent/executor.js`). ✅ 2026-02-22
- T03: Add command-execution guard (confirmation + allowlist) for `run`/`aios_command`/`exec_code` flows (`apps/falcon-voice/agent/tools.js`, `apps/falcon-voice/agent/executor.js`). ✅ 2026-02-22
- T04: Make memory persistence opt-in and secure by default (restricted path/permissions) (`apps/falcon-voice/agent/memory.js`, `apps/falcon-voice/config/loader.js`). ✅ 2026-02-22

## P0 Testing & CI
- T05: Add Falcon app to npm workspaces so app-local tests resolve tooling (`package.json`, `package-lock.json`). ✅ 2026-02-22
- T06: Create Falcon CI workflow running lint + Falcon tests (`.github/workflows/ci.yaml`). ✅ 2026-02-22
- T07: Add orchestrator regression tests (retry/backoff/state transitions) (`apps/falcon-voice/__tests__/orchestrator.test.js`). ✅ 2026-02-22
- T08: Add audio capture tests (`apps/falcon-voice/__tests__/audio-capture.test.js`). ✅ 2026-02-22
- T09: Add audio playback tests (`apps/falcon-voice/__tests__/audio-playback.test.js`). ✅ 2026-02-22
- T10: Add STT provider tests (`apps/falcon-voice/__tests__/stt-provider.test.js`). ✅ 2026-02-22
- T11: Add TTS provider tests (`apps/falcon-voice/__tests__/tts-provider.test.js`). ✅ 2026-02-22
- T12: Add agent memory tests (`apps/falcon-voice/__tests__/agent-memory.test.js`). ✅ 2026-02-22
- T13: Add agent executor/tools tests (`apps/falcon-voice/__tests__/agent-executor.test.js`). ✅ 2026-02-22
- T14: Add provider bridges tests (`apps/falcon-voice/__tests__/provider-bridges.test.js`). ✅ 2026-02-22
- T15: Add CLI entrypoint tests (`apps/falcon-voice/__tests__/cli.test.js`). ✅ 2026-02-22
- T16: Add terminal UI tests (`apps/falcon-voice/__tests__/terminal-ui.test.js`). ✅ 2026-02-22

## P1 Reliability & Runtime
- T17: Add global process exception/rejection handlers with graceful shutdown (`apps/falcon-voice/index.js`). ✅ 2026-02-22
- T18: Ensure pipeline errors are logged in non-UI mode (`apps/falcon-voice/orchestrator.js`). ✅ 2026-02-22
- T19: Add structured logger and correlation IDs for orchestrator command lifecycle (`apps/falcon-voice/index.js`, `apps/falcon-voice/orchestrator.js`). ✅ 2026-02-22
- T20: Add latency/error telemetry counters for STT/TTS/provider switches (same files + docs). ✅ 2026-02-22

## P1 Ops & Release
- T21: Define deterministic release packaging pipeline (artifact + checksum) (`apps/falcon-voice/package.json`, release docs/workflow). ✅ 2026-02-22
- T22: Add service supervision blueprint (systemd/container process spec + healthcheck contract) (ops docs/scripts). ✅ 2026-02-22
- T23: Add environment/secrets matrix + rotation policy for Falcon credentials (`docs/.../release-gates.md` + ops docs). ✅ 2026-02-22
- T24: Add monitoring + alert rules for audio pipeline and provider failures (ops docs + optional scripts). ✅ 2026-02-22
- T25: Add production runbook (deploy/verify/recover) (`docs/stories/epics/epic-falcon-voice-system/runbook.md`). ✅ 2026-02-22
- T26: Add rollback playbook and rehearsal checklist (`docs/stories/epics/epic-falcon-voice-system/rollback.md`). ✅ 2026-02-22

## P2 Validation Gates
- T27: Create release quality gate doc with measurable thresholds for wake-word false-positive rate, PT-BR STT accuracy, TTS latency/naturalness (`docs/stories/epics/epic-falcon-voice-system/release-gates.md`). ✅ 2026-02-22
- T28: Add manual/automated cross-platform validation checklist (macOS/Linux/Windows audio behavior) (same release gate docs). ✅ 2026-02-22

## New Missing Single Tasks (Swarm Delegation)
- T29 (P0, Security Lane): Restrict `file_ops` reads for secret-bearing paths and add explicit confirmation/deny logic for credentials directories (`apps/falcon-voice/agent/tools.js`). ✅ 2026-02-22
- T30 (P1, Security Lane): Route voice-triggered `aiox` command execution through `commandGuard` allowlist + confirmation path (`apps/falcon-voice/orchestrator.js`). ✅ 2026-02-22
- T31 (P2, Runtime Lane): Add consent-gate visibility + blocking reason output to `aiox falcon status` and return non-zero when cloud consent blocks startup (`apps/falcon-voice/index.js`). ✅ 2026-02-22
- T32 (P2, Runtime Lane): Emit structured telemetry/log events for `_runAiosCommand` failure classes (`timeout`, `ENOENT`, `stderr`) (`apps/falcon-voice/orchestrator.js`). ✅ 2026-02-22
- T33 (P2, Security Lane): Validate `voice.agent.memory.persistence` path scope and mode range in config loader validation (`apps/falcon-voice/config/loader.js`). ✅ 2026-02-22
- T34 (P2, DevOps Lane): Add SIGTERM/SIGINT shutdown timeout with forced kill fallback in AIOX CLI wrapper spawn (`.aiox-core/cli/commands/falcon.js`). ✅ 2026-02-22
- T35 (P1, QA Lane): Add unit tests for tool command guards (`guardAiosCommand` and `guardExecCommand`) including allowlist and confirmation branches (`apps/falcon-voice/__tests__/agent-tools-guard.test.js`). ✅ 2026-02-22
- T36 (P1, QA Lane): Add sanitization regression tests for `_sanitizeInput` and `disableInputSanitization` toggles (`apps/falcon-voice/__tests__/agent-sanitization.test.js`). ✅ 2026-02-22
- T37 (P2, QA Lane): Add orchestrator telemetry contract tests covering `getTelemetry()` counters for STT/TTS/provider switch events (`apps/falcon-voice/__tests__/orchestrator-telemetry.test.js`). ✅ 2026-02-22
- T38 (P2, QA Lane): Add orchestrator integration flow test for wake-word -> routing -> provider/agent fallback pipeline (`apps/falcon-voice/__tests__/orchestrator.pipeline.test.js`). ✅ 2026-02-22
- T39 (P2, QA Lane): Add deterministic retry math tests for jitter, max delay clamp, and retry reset behavior (`apps/falcon-voice/__tests__/orchestrator-retry.test.js`). ✅ 2026-02-22

## Agent Swarm Team
- Lane A (`falcon-sec-runtime`): T29, T30, T31, T32, T33, T34
- Lane B (`falcon-qa-contracts`): T35, T36, T37, T38, T39
- Lane C (`falcon-ops-release`): T21, T22, T23, T24, T25, T26, T27, T28

## Evidence Updates (2026-02-22)
- `node - <<'NODE' ...` cloud consent check -> `T01_gate_allowed false reasons stt|tts|provider:claude`
- `node - <<'NODE' ...` transcript sanitization check -> `T02_memory_redacted true my email is [REDACTED_EMAIL] and token [REDACTED_TOKEN]`
- `node - <<'NODE' ...` command guard checks -> `T03_aios_no_confirm false CONFIRMATION_REQUIRED`; `T03_exec_allowlist false COMMAND_NOT_ALLOWED`
- `node - <<'NODE' ...` memory persistence default + secure mode checks -> `T04_save_default false PERSISTENCE_DISABLED`; `T04_file_mode 600`
- `node -c BF-OS/apps/falcon-voice/index.js` -> `index.js syntax: ok`
- `node -c BF-OS/apps/falcon-voice/orchestrator.js` -> `orchestrator.js syntax: ok`
- Runtime dry-run (`node <<'NODE' ...`) confirms command lifecycle structured events with correlation IDs: `command.lifecycle.received`, `command.lifecycle.routed`, `command.lifecycle.completed`
- Runtime dry-run (`node <<'NODE' ...`) confirms telemetry counters exposed via `getTelemetry()` for `stt`, `tts`, and `providerSwitch`
- Runtime dry-run (`node <<'NODE' ...`) confirms non-UI pipeline error reporting logs both structured event (`pipeline.error`) and stderr line (`[falcon-voice] stt_stream: simulated stream failure`)
