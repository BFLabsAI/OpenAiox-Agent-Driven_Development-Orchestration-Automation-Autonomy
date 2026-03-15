# Story: Audio Capture

## Story ID
STORY-FALCON-001.2

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Phase 1)

## Objective
Implement microphone audio capture with configurable sample rate, channel support, and event-based audio chunk emission for real-time streaming.

## Context
Audio capture is the first component in the voice pipeline. It must reliably capture audio from the microphone and emit chunks for STT processing.

## Requirements

### AudioCapture Class (`audio/capture.js`)
- [ ] Extend EventEmitter for 'data', 'error', 'start', 'stop' events
- [ ] `constructor(config)` - Accept audio configuration
- [ ] `async start()` - Start capturing from microphone
- [ ] `async stop()` - Stop capturing and cleanup resources
- [ ] `pause()` / `resume()` - Pause/resume capture
- [ ] `isCapturing()` - Return current capture state
- [ ] Pipe interface for streaming

### Configuration Support
```javascript
{
  input_device: "default",  // Device name or "default"
  sample_rate: 16000,       // 16kHz for Google Cloud STT
  channels: 1,              // Mono audio
  bit_depth: 16,            // 16-bit PCM
  buffer_size: 4096         // Audio buffer size
}
```

### Implementation Details
- [ ] Use `mic` npm package for cross-platform capture
- [ ] Handle device selection (default vs specific device)
- [ ] Emit audio chunks as Buffers
- [ ] Handle microphone errors gracefully
- [ ] Support configurable buffer sizes

### Error Handling
- [ ] Microphone not found error
- [ ] Permission denied error
- [ ] Device busy error
- [ ] Audio format errors

## Acceptance Criteria
- [x] Audio capture starts without errors
- [ ] Audio chunks are emitted with correct format (16kHz, mono, 16-bit)
- [x] Stop() properly releases microphone resources
- [ ] Errors are emitted and handled gracefully
- [ ] Works on macOS, Linux, Windows

## File List
- `BF-OS/apps/falcon-voice/audio/capture.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)

## Example Usage
```javascript
const { AudioCapture } = require('./audio/capture');

const capture = new AudioCapture({ sample_rate: 16000 });
capture.on('data', (chunk) => {
  console.log('Audio chunk:', chunk.length, 'bytes');
});
capture.on('error', (err) => {
  console.error('Capture error:', err);
});

await capture.start();
// ... capture audio ...
await capture.stop();
```

## Notes
- Consider using `node-microphone` as alternative to `mic` for better Windows support
- May need native compilation on some systems
