# Story: Audio Playback

## Story ID
STORY-FALCON-001.3

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Phase 1)

## Objective
Implement speaker audio playback for TTS output with support for streaming, queuing, and interruption (barge-in).

## Context
Audio playback is the final component in the voice pipeline. It must play synthesized speech and support interruption when user speaks.

## Requirements

### AudioPlayback Class (`audio/playback.js`)
- [ ] `constructor(config)` - Accept audio configuration
- [ ] `async play(audioBuffer)` - Play audio buffer (await until complete)
- [ ] `async playStream(stream)` - Play from readable stream
- [ ] `stop()` - Stop current playback immediately
- [ ] `pause()` / `resume()` - Pause/resume playback
- [ ] `isPlaying()` - Return current playback state
- [ ] `setVolume(level)` - Set volume (0.0 to 1.0)
- [ ] Event emission: 'start', 'end', 'error', 'stopped'

### Configuration Support
```javascript
{
  output_device: "default",  // Device name or "default"
  sample_rate: 16000,        // 16kHz
  channels: 1,               // Mono
  bit_depth: 16,             // 16-bit PCM
  volume: 1.0                // Default volume
}
```

### Queue Management
- [ ] Audio queue for sequential playback
- [ ] `queue(audioBuffer)` - Add to queue
- [ ] `clearQueue()` - Clear pending audio
- [ ] `getQueueLength()` - Return queue size

### Interruption Support (Barge-in)
- [ ] `stop()` immediately stops playback
- [ ] `interrupt()` - Stop and clear queue
- [ ] Event emitted on interruption for orchestrator

### Implementation Details
- [ ] Use `speaker` npm package
- [ ] Handle WAV header parsing if needed
- [ ] Support raw PCM audio
- [ ] Handle speaker device errors

## Acceptance Criteria
- [x] Audio playback works without errors
- [x] Multiple audio buffers can be queued
- [x] Stop() immediately halts playback
- [ ] Volume control works correctly
- [ ] Errors are handled gracefully
- [ ] Works on macOS, Linux, Windows

## File List
- `BF-OS/apps/falcon-voice/audio/playback.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)

## Example Usage
```javascript
const { AudioPlayback } = require('./audio/playback');

const playback = new AudioPlayback({ sample_rate: 16000 });

playback.on('end', () => console.log('Playback finished'));
playback.on('error', (err) => console.error('Playback error:', err));

// Play single buffer
await playback.play(audioBuffer);

// Queue multiple
playback.queue(buffer1);
playback.queue(buffer2);

// Interrupt
playback.interrupt();
```

## Notes
- Consider adding audio format conversion utilities
- May need different handling for different audio formats
