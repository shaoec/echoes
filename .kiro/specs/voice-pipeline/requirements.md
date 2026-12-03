# Voice Pipeline — Requirements

## REQ-VP-001: Voice Clone
WHEN the user submits a voice sample of at least 10 seconds,
THE SYSTEM SHALL clone the voice using Fish Audio API and return a voice_id.

## REQ-VP-002: Speech Generation
WHEN the user approves a message and a voice_id exists,
THE SYSTEM SHALL generate speech using Fish Audio TTS with the cloned voice.

## REQ-VP-003: Text Length Limit
THE SYSTEM SHALL enforce a 500-character maximum on message text before sending to Fish Audio TTS (free tier limit).

## REQ-VP-004: Audio Enhancement
WHEN the voice sample contains background noise,
THE SYSTEM SHALL enable Fish Audio enhance_audio_quality flag.

## REQ-VP-005: Mock Mode
WHEN NEXT_PUBLIC_MOCK_MODE is true,
THE SYSTEM SHALL skip real API calls and return mock voice_id and silent audio.

## REQ-VP-006: Error Handling
WHEN Fish Audio returns a 402 (credits exhausted),
THE SYSTEM SHALL show "Voice credits used. Please try again tomorrow." and NOT fall back to generic TTS.
