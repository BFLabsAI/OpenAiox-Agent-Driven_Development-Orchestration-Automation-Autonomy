# Falcon Voice Release Gates

## Scope
- Task coverage: `T27`, `T28`
- Purpose: objective pass/fail criteria for production release approval

## Gate Summary
A release is `GO` only when every gate below is PASS and evidence is attached.

| Gate | Metric | Threshold | Sample Size | Fail Condition |
|---|---|---|---|---|
| A Wake-word quality | False positives/hour (quiet room) | `<= 0.20/hr` | `>= 10h` passive capture | `> 0.20/hr` |
| B PT-BR STT accuracy | Word Error Rate (WER) | `<= 10%` overall and `<= 14%` noisy subset | `>= 300` utterances | Any threshold exceeded |
| C TTS latency + naturalness | P95 latency + MOS | `P95 <= 1200ms` and `MOS >= 4.0/5` | `>= 200` requests; `>= 10` raters | Either threshold missed |
| D Provider reliability | Success ratio | `>= 99.0%` | `>= 500` mixed prompts | `< 99.0%` |
| E Runtime stability | Crash/restart behavior | `0` crash loops and `<= 1` restart/24h | `>= 24h` soak | Crash loop or restart over limit |

## Evidence Contract (required for each gate)
Store in `BF-OS/docs/stories/epics/epic-falcon-voice-system/evidence/<release-id>/`:
1. Raw dataset export (`.json` or `.csv`).
2. Calculation script or notebook with exact formula.
3. Final metric summary with timestamp.
4. Reviewer sign-off (name + date).

## Gate Execution Procedure
1. Freeze candidate at exact git SHA.
2. Execute gate tests in this order: A, B, C, D, E.
3. Publish each gate result as `PASS` or `FAIL` with raw data link.
4. Block production deploy on first failure.
5. Re-run only failed gates after remediation.

## Metric Definitions

### Gate A: Wake-word False Positive Rate
- Formula: `false_activations / passive_hours`
- Test conditions:
  - Microphone active, no intentional wake phrases.
  - 3 environments: quiet room, office noise, TV background.
- Pass threshold applies to quiet-room data; other environments are tracked for trend.

### Gate B: PT-BR STT Accuracy
- Formula: `WER = (S + D + I) / N`.
- Dataset requirements:
  - PT-BR command corpus pinned by version.
  - Include accents from at least 3 regions.
  - Noise tiers: low/medium/high.
- Pass only when both overall and noisy-subset thresholds pass.

### Gate C: TTS Quality
- Latency formula: `p95(falcon_tts_latency_ms)` over 200+ requests.
- MOS method:
  - 1-5 rubric (1=unintelligible, 5=natural).
  - At least 10 raters; average score used.
- Both latency and MOS must pass.

### Gate D: Provider Bridge Reliability
- Formula: `1 - (provider_errors / provider_requests)`.
- Include mixed prompt classes: status, execution, fallback.
- Validate retry behavior and timeout taxonomy in evidence.

### Gate E: Stability Soak
- 24h run under production-like supervision.
- Export restart count and crash signals from supervisor.
- Fail on any crash loop or more than one restart.

## T28 Cross-Platform Validation Matrix
All OS tracks must pass before release:

### macOS
- [ ] `node ./bin/falcon.js status` succeeds.
- [ ] Microphone permission flow validated.
- [ ] `node ./bin/falcon.js test-stt --duration 3` returns transcript.
- [ ] `node ./bin/falcon.js test-tts --text "teste macOS"` plays audio.
- [ ] Wake-word activate/deactivate path validated manually.

### Linux
- [ ] `node ./bin/falcon.js status` succeeds.
- [ ] ALSA/Pulse/PipeWire capture path validated.
- [ ] `systemctl status falcon-voice` healthy.
- [ ] STT/TTS smoke commands succeed.
- [ ] Supervisor restart policy validated.

### Windows
- [ ] `node .\\bin\\falcon.js status` succeeds.
- [ ] WASAPI input/output default path validated.
- [ ] STT/TTS smoke commands succeed.
- [ ] Wake-word activate/deactivate validated.
- [ ] CLI/provider bridge invocation validated.

## Release Decision Rules
- `GO`: all gates PASS, all platforms PASS, rollback rehearsal current (<= 30 days).
- `NO-GO`: any gate FAIL, any platform FAIL, missing evidence, or stale rollback rehearsal.

## Approval Record Template
```text
Release ID: <release-id>
Candidate SHA: <sha>
Gate A: PASS|FAIL
Gate B: PASS|FAIL
Gate C: PASS|FAIL
Gate D: PASS|FAIL
Gate E: PASS|FAIL
Cross-platform: PASS|FAIL
Rollback rehearsal date: <YYYY-MM-DD>
Decision: GO|NO-GO
Approvers: <release-engineer>, <on-call-approver>
Timestamp: <ISO-8601>
```
