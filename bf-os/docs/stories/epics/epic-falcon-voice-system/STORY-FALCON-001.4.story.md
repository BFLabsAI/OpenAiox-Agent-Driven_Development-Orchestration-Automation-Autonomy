# Story: Google Cloud STT

## Story ID
STORY-FALCON-001.4

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Phase 2)

## Objective
Implement real-time streaming speech-to-text using Google Cloud Speech API with Chirp 2 model for optimal PT-BR recognition.

## Context
STT is the core speech recognition component. It must provide real-time transcription with low latency and high accuracy for Portuguese.

## Requirements

### GoogleSTTProvider Class (`stt/google-provider.js`)
- [ ] `constructor(config)` - Accept STT configuration
- [ ] `async initialize()` - Initialize Google Cloud Speech client
- [ ] `async createStreamingRecognition()` - Create duplex stream for real-time STT
- [ ] `async transcribeFile(filePath)` - Transcribe pre-recorded audio file
- [ ] `async close()` - Close client and cleanup

### Streaming Recognition
- [ ] Duplex stream interface (write audio, read transcripts)
- [ ] Emit interim results for real-time feedback
- [ ] Emit final results when utterance complete
- [ ] Handle stream errors and reconnection

### Configuration Support
```javascript
{
  provider: "google_cloud",
  model: "chirp_2",              // Latest model, best PT-BR
  language: "pt-BR",
  encoding: "LINEAR16",
  sample_rate: 16000,
  enable_automatic_punctuation: true,
  enable_speaker_diarization: false,  // Single speaker mode
  streaming_config: {
    interim_results: true,       // Real-time partial results
    single_utterance: false      // Continuous listening
  }
}
```

### Result Format
```javascript
{
  transcript: "olá falcon switch to codex",
  isFinal: true,                 // false for interim results
  confidence: 0.95,
  languageCode: "pt-BR"
}
```

### Implementation Details
- [ ] Use `@google-cloud/speech` npm package v6.0+
- [ ] Implement bidirectional streaming
- [ ] Handle Google Cloud authentication
- [ ] Implement exponential backoff for errors
- [ ] Support both streaming and batch modes

### Error Handling
- [ ] Authentication errors
- [ ] Quota exceeded errors
- [ ] Network timeout errors
- [ ] Invalid audio format errors

## Acceptance Criteria
- [ ] Streaming recognition works in real-time
- [ ] PT-BR speech transcribed with >90% accuracy
- [ ] Interim results emitted during speech
- [ ] Final results emitted when utterance complete
- [ ] Errors handled gracefully with reconnection
- [x] Client properly closed on shutdown

## File List
- `BF-OS/apps/falcon-voice/stt/google-provider.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)
- STORY-FALCON-001.2 (Audio Capture)
- Google Cloud credentials configured

## Example Usage
```javascript
const { GoogleSTTProvider } = require('./stt/google-provider');

const stt = new GoogleSTTProvider({
  model: 'chirp_2',
  language: 'pt-BR',
  sample_rate: 16000
});

await stt.initialize();
const stream = await stt.createStreamingRecognition();

stream.on('data', (data) => {
  const result = data.results[0];
  if (result) {
    console.log(result.isFinal ? 'FINAL:' : 'INTERIM:',
                result.alternatives[0].transcript);
  }
});

// Pipe audio from capture
audioCapture.pipe(stream);

// Cleanup
await stt.close();
```

## Notes
- Chirp 2 model provides best PT-BR accuracy (~5% WER)
- Streaming has 5-minute limit, implement reconnection
- Consider implementing voice activity detection at STT level
