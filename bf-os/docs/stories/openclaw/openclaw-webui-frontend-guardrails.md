# OpenClaw / Falcon WebUI Frontend Guardrails

This document defines the frontend constraints for the Falcon/OpenClaw WebUI in `apps/falcon-voice/web/`.

These items must not change without coordinated backend updates and validation.

## Scope

Applies to:

- `apps/falcon-voice/web/public/index.html`
- `apps/falcon-voice/web/public/app.js`
- `apps/falcon-voice/web/public/styles.css`
- `apps/falcon-voice/web/server.js`

## Non-Negotiable Contracts

### 1. Static entrypoints and served paths

These paths are part of the current runtime contract and must remain valid:

- `/` must resolve to `index.html`
- `/app.js` must remain available
- `/styles.css` must remain available
- `/health` must remain available
- `/live` must remain the WebSocket endpoint

Reason:
`server.js` serves static assets directly and the browser boot sequence assumes these exact paths.

## 2. Required DOM IDs

The following element IDs are hard-coded in `app.js` and must not be renamed or removed unless `app.js` is updated in the same change:

- `state`
- `log`
- `toggleMic`
- `sendText`
- `textInput`

Reason:
The client script binds directly with `document.getElementById(...)` and does not have fallback handling.

## 3. WebSocket message types from server to browser

The browser currently expects these message types:

- `ready`
- `connected`
- `input_transcript`
- `output_transcript`
- `audio`
- `text`
- `closed`
- `error`
- `turn_complete`
- `interrupted`

Do not rename these message types.

Do not remove currently emitted fields without updating both sides.

Reason:
The frontend parses `payload.type` directly and branches on exact string matches.

## 4. WebSocket message shapes from browser to server

The server currently accepts these browser message shapes:

Text turn:

```json
{
  "type": "text",
  "text": "hello",
  "turnComplete": true
}
```

Audio chunk:

```json
{
  "type": "audio",
  "data": "<base64 pcm16 payload>"
}
```

Do not rename:

- `type`
- `text`
- `turnComplete`
- `data`

Reason:
`server.js` reads these fields directly and ignores invalid shapes.

## 5. Audio format assumptions

The current browser audio pipeline assumes:

- microphone capture is converted to mono PCM16
- microphone data is downsampled to 16 kHz before sending
- outbound audio payloads are base64-encoded PCM16 chunks
- playback sample rate is inferred from `mimeType`, defaulting to `16000`

Do not change the audio encoding format in the frontend unless the backend provider contract changes with it.

Reason:
The current STT/TTS bridge is not format-agnostic.

## 6. Browser interaction model

The following user actions are part of the current behavior contract:

- clicking the mic button toggles microphone streaming on and off
- clicking `Send` submits the current text input
- pressing `Enter` in the text input submits the message
- the log area appends entries instead of replacing history

Reason:
These are the only implemented interaction paths in the current WebUI.

## 7. Health endpoint response contract

`/health` currently returns JSON with these keys:

- `ok`
- `service`
- `liveMode`
- `liveModel`
- `sttProvider`
- `ttsProvider`

Do not remove or rename these fields without updating tests and any operational checks.

Reason:
There is explicit test coverage for this endpoint and it is used as the basic runtime probe.

## 8. Current test-coupled strings

The existing web server test currently checks for:

- `FALCON JARVIS Live` in the HTML
- `new WebSocket` in `app.js`

These are not product contracts, but changing them will break current tests unless the tests are updated in the same change.

## Allowed Changes Without Backend Work

These are generally safe if the contracts above remain intact:

- visual redesigns
- layout changes
- copy changes outside test-coupled strings
- CSS refactors
- accessibility improvements
- animation and motion changes
- adding non-breaking UI elements
- adding client-side status indicators based on existing events

## Changes That Require Coordination

These should not be done as frontend-only work:

- renaming DOM IDs used by `app.js`
- changing WebSocket endpoint path
- changing message type names
- changing payload field names
- changing audio encoding or sample-rate assumptions
- replacing the current direct DOM script with a framework without preserving runtime behavior
- changing `/health` response shape

## Required Validation After Any Frontend Change

At minimum, validate:

1. Page loads from `/`
2. `app.js` and `styles.css` load successfully
3. WebSocket connects to `/live`
4. Text send still works
5. Mic toggle still starts and stops capture
6. Audio playback still works
7. `/health` still returns the expected JSON shape
8. Existing `web-server.test.js` still passes

## Source of Truth

If this document and the code disagree, verify against:

- `apps/falcon-voice/web/server.js`
- `apps/falcon-voice/web/public/app.js`
- `apps/falcon-voice/__tests__/web-server.test.js`

Then update this document in the same change.
