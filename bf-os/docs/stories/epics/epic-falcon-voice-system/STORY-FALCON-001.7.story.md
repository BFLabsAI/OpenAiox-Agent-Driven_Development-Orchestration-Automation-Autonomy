# Story: Wake Word Detection

## Story ID
STORY-FALCON-001.7

## Epic
EPIC-FALCON-VOICE-001

## Status
Done

## Priority
High (Phase 3)

## Objective
Implement wake word detection to activate Falcon when the user says "Olá Falcon" (or variations).

## Context
Wake word detection allows Falcon to remain in a low-power listening state until activated by the user, preventing false triggers.

## Requirements

### WakeWordDetector Class (`commands/wake-word.js`)
- [ ] `constructor(config)` - Accept wake word configuration
- [ ] `check(transcript)` - Check if transcript contains wake word
- [ ] `checkPartial(transcript)` - Check interim transcript (early detection)
- [ ] `getWakeWords()` - Return array of configured wake words
- [ ] `addWakeWord(phrase)` - Add new wake word variation
- [ ] `removeWakeWord(phrase)` - Remove wake word variation

### Configuration Support
```javascript
{
  wake_word: "olá falcon",
  wake_word_variations: [
    "olá falcon",
    "oi falcon",
    "hey falcon",
    "falcon"
  ],
  case_sensitive: false,
  allow_partial: true        // Detect on interim results
}
```

### Detection Logic
- [ ] Primary: Exact phrase match after wake word
- [ ] Secondary: Fuzzy match for variations
- [ ] Normalization: Lowercase, remove accents for matching
- [ ] Position: Wake word can be at start or anywhere in phrase

### State Management
- [ ] `isActivated` - Currently in active mode
- [ ] `lastActivationTime` - Timestamp of last activation
- [ ] `activationTimeout` - Time before returning to listening mode

### Events
- [ ] `on('activated', callback)` - Wake word detected
- [ ] `on('deactivated', callback)` - Timeout or explicit deactivation
- [ ] `on('detected', callback)` - Wake word found in transcript

## Acceptance Criteria
- [x] "olá falcon" triggers activation
- [x] "oi falcon" triggers activation
- [x] "hey falcon" triggers activation
- [x] Detection works with case variations ("OLÁ FALCON")
- [x] Detection works with accent variations ("ola falcon")
- [ ] False positive rate <5%
- [ ] Detection latency <100ms
- [x] State transitions are emitted as events

## File List
- `BF-OS/apps/falcon-voice/commands/wake-word.js`

## Dependencies
- STORY-FALCON-001.1 (App Structure & Configuration)

## Example Usage
```javascript
const { WakeWordDetector } = require('./commands/wake-word');

const detector = new WakeWordDetector({
  wake_word: 'olá falcon',
  wake_word_variations: ['olá falcon', 'oi falcon', 'hey falcon']
});

detector.on('activated', () => {
  console.log('Wake word detected! Listening for command...');
});

detector.on('deactivated', () => {
  console.log('Returning to wake word listening mode');
});

// Check transcribed speech
if (detector.check(transcript)) {
  // Wake word found, extract command
  const command = detector.extractCommand(transcript);
}
```

## Notes
- Could integrate with Porcupine or Snowboy for more accurate detection
- Current implementation uses simple string matching
- Consider ML-based detection for better accuracy in noisy environments
