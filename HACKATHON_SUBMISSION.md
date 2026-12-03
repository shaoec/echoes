# Echoes from Beyond — Kiroween 2026 Submission

## Project Name
Echoes from Beyond

## Tagline
Upload their photo and voice. AI writes the message. Their face speaks it. Download the video and keep it forever.

## Category
**Frankenstein** — 4 AI technologies from different domains stitched into one seamless experience.

---

## Description

Echoes from Beyond lets you upload a photo and a 15-second voice clip of someone you've lost. AI writes a heartfelt message as that person, clones their voice to speak it, and generates a talking-head video where their portrait comes alive — lips syncing, head moving, eyes blinking — delivering the words they never got to say.

### The Flow
1. Upload a photo (or take one with the camera)
2. Upload a voice clip (or record 15 seconds with the microphone)
3. Choose the occasion — Wedding Blessing, Proud Moment, Birthday Wish, or Bedtime Story
4. Pick the language (14 supported) and add personal memories
5. AI writes the message → Voice is cloned → Speech is generated → Portrait comes alive
6. Watch the talking video, then download it to keep forever

### Features
- **4 occasion themes** with custom AI prompts tuned to each emotional context
- **14 languages** including English, Hindi, Spanish, Arabic, Bengali, Tamil, Urdu, and more
- **Voice cloning from 15 seconds** of audio — a voicemail, a video, a phone recording
- **Talking-head video** — the photo's face moves and speaks with lip sync
- **Camera capture + voice recording** built into the browser
- **Download the MP4 video** with voice + face animation together
- **Files never stored** — processed in real-time, discarded after delivery
- **Consent required** before any processing begins
- **Graceful fallback** — if video generation fails, the experience continues with voice over animated portrait

### The Frankenstein — 4 AI Technologies Stitched Together
1. **Google Gemini** (Creative AI) — writes emotional, context-aware messages in 14 languages as the deceased person speaking in first person
2. **Fish Audio** (Voice Cloning + TTS) — captures the unique voice identity from 15 seconds of audio, then generates new speech in that exact voice
3. **Stork.ai** (Talking-Head Video) — takes the photo and the cloned audio, generates a video with lip sync, natural head movement, and eye blinks
4. **Canvas + Framer Motion** (Cinematic Experience) — theme-colored particle systems, Ken Burns photo animation, word-by-word text reveal synced to playback

None of these were designed to work together. Echoes stitches them into one experience where a photograph speaks in a real person's voice.

---

## How Kiro Was Used

### Spec-Driven Development
5 complete specs with EARS requirements, architecture design documents, and task tracking:
- **Voice Pipeline** — Fish Audio clone + TTS integration with error handling and fallback
- **Story Engine** — Gemini prompt architecture with 4 theme templates, 14 languages, gender-neutral constraints
- **Portrait Animation** — Stork.ai upload → create → poll → result flow with 90-second timeout
- **Playback Experience** — Video/audio playback sync, word-by-word reveal, canvas particles, download system
- **Upload Experience** — Photo/voice capture, MediaRecorder with 15s auto-stop, split layout design

Each requirement uses EARS syntax (Event-Action-Response-State) with rationale explaining the "why" behind every constraint. Tasks trace back to specific requirements.

### Custom Agents
- **Grief Counselor Agent** — reviews AI-generated messages for emotional appropriateness: enforces first-person voice, blocks AI self-references, ensures theme-matching tone, provides per-theme sensitivity guidance
- **API Integrator Agent** — documents integration patterns for Fish Audio (unusual `model` header), Stork.ai (raw-bytes upload, not FormData), and the full error handling matrix for all three services

### Agent Hooks
3 hooks configured:
- **Type-check on save** — catches TypeScript errors immediately
- **API schema validation** — verifies API route contracts after implementation
- **Consent flow verification** — ensures consent is required before processing

### Steering Documents
- **Product Vision** — 4 themes with emotional context, cultural sensitivity rules (gender-neutral, no religious references), ethical guardrails for grief technology
- **Tech Stack** — every API choice documented with the rejected alternative and why (Fish Audio over ElevenLabs: free tier; Stork over D-ID: not blocked on corporate networks, pay-as-you-go)
- **Coding Standards** — error handling patterns, graceful degradation chain, Stork polling pattern, base64 audio encoding for sessionStorage

### MCP
Context7 configured for live documentation of Next.js, Tailwind CSS, and Framer Motion during development.

### Property-Based Testing
13 property-based tests using Vitest + fast-check:
- Theme configs: all required fields present, valid accent colors, prompt variables resolve correctly
- Language configs: unique codes, all have native labels, Hindi and English always present
- Prompt templates: variable replacement produces no leftover placeholders (tested with 50 random inputs per theme)

PBT caught a real issue: fast-check generated strings containing `{memories}` as a value, which re-introduced placeholder syntax after replacement. Fixed by constraining generated strings to exclude curly braces.

### What Was Not Used
Transparency matters — here's what we did NOT use and why:
- **Kiro Crew** — not used. The project was built with a single agent in Kiro IDE. In hindsight, parallel agents for voice pipeline and UI would have been faster.
- **Kiro Powers** — not used. We relied on steering docs and MCP for framework guidance instead.
- **Kiro CLI / Kiro Web** — not used. The entire build happened in Kiro IDE.

---

## Technical Details

- **Framework:** Next.js 16 with App Router, TypeScript strict mode
- **Styling:** Tailwind CSS v4, Framer Motion for animations
- **APIs:** Google Gemini flash-lite-latest, Fish Audio S2.1 Pro Free, Stork.ai Talking Photo
- **Testing:** Vitest + fast-check (property-based)
- **Deployment:** Vercel
- **API Key Rotation:** Multiple Stork keys auto-rotate on 402 (insufficient credits)
