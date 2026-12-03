# Voice Pipeline — Design

## Architecture
```
Voice file (Blob) → /api/voice/clone → Fish Audio POST /model → voice_id
Message text + voice_id → /api/voice/speak → Fish Audio POST /v1/tts → audio MP3
```

## Fish Audio API Integration
- Clone: POST /model (FormData: voices=file, type=tts, train_mode=fast, enhance_audio_quality=true)
- Speak: POST /v1/tts (JSON: text, reference_id) with header model: s2.1-pro-free
- Auth: Bearer token from FISH_AUDIO_API_KEY env var

## Mock Mode
When NEXT_PUBLIC_MOCK_MODE=true:
- cloneVoice() returns { voiceId: "mock-voice-id-{timestamp}", status: "trained" }
- generateSpeech() returns Buffer.alloc(1000) (silent audio)
- Zero API calls, zero credit usage

## Error Handling
- 401: Invalid API key → "Please check your Fish Audio API key"
- 402: Credits exhausted → "Voice credits used" (never fall back to fake voice)
- 429: Rate limited → retry after 2 seconds, max 3 retries
- Network error → "Connection failed. Please check your internet"
