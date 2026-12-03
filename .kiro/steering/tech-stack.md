---
inclusion: always
---
# Echoes from Beyond — Technical Architecture

## Stack

| Layer | Choice | Version |
|-------|--------|---------|
| Framework | Next.js (App Router) | 16 |
| Language | TypeScript | strict mode |
| Styling | Tailwind CSS | v4 |
| Animation | framer-motion | latest |
| AI Text | Google Gemini (via Vercel AI SDK) | gemini-2.0-flash-lite-latest |
| Voice Clone + TTS | Fish Audio | S2.1 Pro Free |
| Face Animation | Stork.ai | Talking Photo API |
| File Upload | react-dropzone | latest |
| Audio Recording | MediaRecorder API | native browser |
| Deployment | Vercel | — |

## Why These APIs (Trade-offs That Matter)

### Google Gemini flash-lite-latest over GPT-4o or Claude
- **Free tier is generous.** 30 RPM, 1M tokens/day. For a demo app generating 100-500 char messages, this is effectively unlimited.
- **Fast.** flash-lite returns in <2s for short prompts. GPT-4o is 3-5s. When someone is emotionally waiting for a message from their deceased parent, every second of latency is felt.
- **Good enough for the task.** We're generating short, emotionally tuned messages — not code or analysis. flash-lite handles this well with proper prompting.
- **Trade-off accepted:** Less nuanced than Sonnet or GPT-4o for complex emotional registers. We compensate with detailed system prompts per theme and language.

### Fish Audio S2.1 Pro Free over ElevenLabs
- **Free tier exists.** ElevenLabs instant voice clone requires a paid plan ($5/mo minimum). Fish Audio S2.1 Pro Free allows voice cloning and TTS at no cost with rate limits.
- **Clone from 15 seconds.** Fish Audio can clone from as little as 10 seconds of audio. ElevenLabs recommends 1+ minutes for quality cloning.
- **500-character TTS limit on free tier.** This is a hard constraint that shapes our entire message generation pipeline. Gemini prompts must enforce this limit.
- **Trade-off accepted:** Audio quality is slightly lower than ElevenLabs. The voice will sound close but not identical. For an emotional demo, "recognizably similar" is sufficient.

### Stork.ai Talking Photo over D-ID
- **Not blocked on corporate networks.** D-ID's domain is flagged by many corporate firewalls and content filters. Stork.ai is newer and passes through cleanly. For a hackathon demo where judges may be on corporate WiFi, this matters.
- **Pay-as-you-go pricing.** D-ID requires a subscription. Stork charges per video. For a demo with limited runs, per-use is cheaper.
- **Simple REST API.** Upload asset → create job → poll for result. No WebSocket complexity, no streaming. Clean request/response cycle.
- **Trade-off accepted:** Stork is a newer service with less documentation and community support. API may have rough edges. We build robust polling and fallback logic to compensate.

## Architecture

```
Browser (client)
  │
  ├─ Upload photo + voice clip
  ├─ Select theme + language
  │
  ▼
Next.js API Routes (server, Vercel serverless)
  │
  ├─ POST /api/generate-message
  │    → Gemini flash-lite (text generation)
  │    ← 100-500 char message
  │
  ├─ POST /api/clone-voice
  │    → Fish Audio POST /model (voice cloning)
  │    ← voiceId (model _id)
  │
  ├─ POST /api/speak
  │    → Fish Audio POST /v1/tts (text-to-speech)
  │    ← audio blob (WAV/MP3)
  │
  ├─ POST /api/generate-video
  │    → Stork.ai POST /uploads (photo upload)
  │    → Stork.ai POST /talking-photo (create job)
  │    → Stork.ai GET /talking-photo?id= (poll)
  │    ← video URL (MP4)
  │
  ▼
Browser (client)
  ├─ Preview video
  ├─ Download MP4
```

All external API calls happen server-side through Next.js API routes. API keys never reach the client. The client sends user assets to our API routes, which proxy to external services and return results.

## State Management

No database. No persistent storage. The entire app state lives in:

1. **React useState** — current step, form data, processing status
2. **sessionStorage** — audio blobs (base64-encoded) and photo data URLs for navigation between pages without re-upload. Cleared on tab close.
3. **URL params** — none. No deep linking into the flow. Users start from the beginning every time. This is intentional — the consent flow cannot be skipped.

### Why sessionStorage for audio

Audio blobs from voice recording and TTS output need to survive page navigation in the Next.js App Router. Options considered:
- **React context**: Lost on hard navigation. App Router page transitions can trigger full re-renders.
- **localStorage**: Persists across sessions. We explicitly do not want voice data surviving a tab close.
- **sessionStorage**: Survives soft navigation, cleared on tab close. Base64 encoding adds ~33% size overhead but keeps the data serializable. For a 15-second voice clip (~250KB WAV), the encoded size (~333KB) is well within sessionStorage's 5MB limit.

## Performance Budgets

These are user-facing latency targets. The person waiting is emotionally invested — long waits without feedback cause anxiety, not just impatience.

| Operation | Target | Measured Against |
|-----------|--------|-----------------|
| Message generation (Gemini) | < 2 seconds | Time from API call to streamed completion |
| Voice cloning (Fish Audio) | < 5 seconds | Time from model upload to "trained" state |
| Text-to-speech (Fish Audio) | < 15 seconds | Time from TTS request to full audio blob received |
| Video generation (Stork.ai) | < 90 seconds | Time from job creation to video URL available |

Video generation is the bottleneck. The UI must communicate progress during this wait — not a spinner, but a contemplative animation with status text ("Preparing the message...", "Almost ready...").

## Environment Variables

```env
# Required — app will not function without these
GOOGLE_GENERATIVE_AI_API_KEY=   # Google AI Studio → API Keys
FISH_AUDIO_API_KEY=             # Fish Audio dashboard → API Keys
STORK_API_KEY=                  # Stork.ai dashboard → API section

# Development
NEXT_PUBLIC_MOCK_MODE=true      # Skips real API calls, returns fixtures
```

All keys are server-side only (no NEXT_PUBLIC_ prefix). The mock mode flag is the only client-visible env var. In mock mode, API routes return pre-built fixtures so the full UI flow can be developed and demoed without burning API credits.

## Vercel Deployment Notes

- **Function timeout:** Vercel Hobby plan has a 60-second function timeout. Stork video generation can take up to 90 seconds. The API route must return a job ID immediately and the client polls a separate status endpoint. Do not hold the connection open.
- **Payload size:** Vercel limits request bodies to 4.5MB on Hobby. Voice clips (15s WAV ≈ 250KB) and photos (compressed JPEG ≈ 1-3MB) fit comfortably. Reject uploads over 4MB client-side to stay safe.
- **Cold starts:** First request after idle may take 1-2 seconds. The generate-message route (Gemini) is the most likely cold-start target since it's the first API call in the flow. Pre-warming is not worth the complexity for a demo.
