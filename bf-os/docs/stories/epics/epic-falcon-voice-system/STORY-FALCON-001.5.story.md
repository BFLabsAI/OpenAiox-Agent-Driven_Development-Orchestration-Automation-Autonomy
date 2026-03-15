# Story: Google Cloud TTS

## Story ID
STORY-FALCON-001.5

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
Critical (Phase 2)

## Objective
Implement natural text-to-speech using Google Cloud TTS API with Neural2 voice for Portuguese (male voice).

## Context
TTS provides the voice output for Falcon. It must produce natural-sounding speech with low latency.

## Requirements

### GoogleTTSProvider Class (`tts/google-provider.js`)
- [ ] `constructor(config)` - Accept TTS configuration
- [ ] `async initialize()` - Initialize Google Cloud TTS client
- [ ] `async synthesize(text, options = {})` - Convert text to audio buffer
- [ ] `async synthesizeSSML(ssml)` - Convert SSML to audio buffer
- [ ] `async close()` - Close client and cleanup

### Configuration Support
```javascript
{
  provider: "google_cloud",
  voice: {
    language_code: "pt-BR",
    name: "pt-BR-Neural2-B",      // Male voice
    ssml_gender: "MALE"
  },
  audio_encoding: "LINEAR16",     // Raw PCM for speaker
  speaking_rate: 1.0,             // Speed multiplier
  pitch: 0.0,                     // Pitch adjustment (-20 to 20)
  volume_gain_db: 0.0             // Volume adjustment
}
```

### SSML Support
- [ ] Support `<speak>` tags
- [ ] Support `<break>` for pauses
- [ ] Support `<emphasis>` for emphasis
- [ ] Support `<prosody>` for rate/pitch control
- [ ] Auto-wrap plain text in `<speak>` tags

### Audio Output Format
- [ ] Return raw PCM audio buffer (LINEAR16)
- [ ] Compatible with AudioPlayback component
- [ ] Support configurable sample rate

### Performance
- [ ] Cache frequently used phrases
- [ ] Implement request queuing
- [ ] Support streaming synthesis if available

### Error Handling
- [ ] Text too long errors (split text)
- [ ] Invalid SSML errors
- [ ] Quota exceeded errors
- [ ] Network timeout errors

## Acceptance Criteria
- [ ] Text is synthesized to natural-sounding speech
- [ ] PT-BR Neural2 male voice is used
- [ ] Speaking rate and pitch are configurable
- [x] SSML is properly processed
- [ ] Audio buffer is playable by AudioPlayback
- [ ] Errors handled gracefully
- [ ] Response latency <500ms for typical phrases

## File List
- `BF-OS/apps/falcon-voice/tts/google-provider.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)
- STORY-FALCON-001.3 (Audio Playback)
- Google Cloud credentials configured

## Example Usage
```javascript
const { GoogleTTSProvider } = require('./tts/google-provider');

const tts = new GoogleTTSProvider({
  voice: {
    language_code: 'pt-BR',
    name: 'pt-BR-Neural2-B'
  },
  speaking_rate: 1.0
});

await tts.initialize();

// Synthesize plain text
const audioBuffer = await tts.synthesize('Olá! Eu sou o Falcon.');

// Synthesize SSML
const ssmlAudio = await tts.synthesizeSSML(`
  <speak>
    Mudando para <emphasis level="strong">Claude</emphasis>.
    <break time="500ms"/>
    O que você precisa?
  </speak>
`);

// Play via AudioPlayback
await playback.play(audioBuffer);

await tts.close();
```

## Notes
- Neural2 voices provide best quality
- pt-BR-Neural2-B is male, pt-BR-Neural2-A is female
- Maximum text length is 5000 bytes
- Consider implementing text chunking for long responses
