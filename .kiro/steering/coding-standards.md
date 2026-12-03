---
inclusion: always
---
# Echoes from Beyond — Coding Standards

## Naming Conventions

| Element | Convention | Example |
|---------|-----------|---------|
| Files | kebab-case | `photo-uploader.tsx` |
| Components | PascalCase | `PhotoUploader` |
| Functions | camelCase | `cloneVoice` |
| Types/Interfaces | PascalCase | `EchoInput`, `ThemeId` |
| Constants | UPPER_SNAKE_CASE | `THEMES`, `MAX_MESSAGE_LENGTH` |
| API routes | kebab-case folders | `app/api/clone-voice/route.ts` |
| Hooks | camelCase with `use` prefix | `useVoiceRecorder` |

## Component Rules

- One component per file. No barrel exports — import from the file directly.
- Props interface defined above the component, named `{Component}Props`.
- Keep components under 150 lines. If a component grows beyond this, extract sub-components or move logic into a custom hook.
- All user-facing text must be compassionate and respectful. This app handles grief. Never use casual error language ("Oops!"), tech jargon ("API timeout"), or dismissive phrasing ("Try again later").

## Voice Recording Constraints

- **Maximum duration: 15 seconds.** The MediaRecorder must enforce this with a hard stop. Display a countdown timer during recording.
- **Minimum duration: 10 seconds.** Fish Audio needs at least 10 seconds for a recognizable clone. If the user stops early, show a gentle prompt: "A longer recording helps us capture their voice more clearly. Could you try for at least 10 seconds?"
- **Accepted formats:** audio/* and video/* (some phones record voice memos as video). Validate MIME type client-side but be permissive — Fish Audio handles format conversion.
- **File size limit:** 25MB max. A 15-second WAV is ~250KB; this limit is for users uploading pre-existing files in uncompressed formats.

## Photo Upload Constraints

- **Accepted formats:** image/* only (JPEG, PNG, WebP, HEIC).
- **File size limit:** 10MB max. Compress client-side if over 4MB to stay within Vercel payload limits.
- **Face requirement:** Stork.ai needs a clear, front-facing photo with one visible face. The UI should guide this ("A clear photo of their face works best") but we cannot validate face presence client-side — Stork will return an error if the photo doesn't work.

## API Route Patterns

All external API communication goes through Next.js API routes in `app/api/`. Never call external APIs from client components.

### Standard route structure

```typescript
export async function POST(request: Request) {
  try {
    // 1. Parse and validate input
    const body = await request.json();
    // 2. Call external API
    const result = await callExternalService(body);
    // 3. Return success
    return Response.json({ success: true, data: result });
  } catch (error) {
    // 4. Log full error server-side
    console.error('[api/route-name]', error);
    // 5. Return kind error to client
    return Response.json(
      { success: false, error: 'Something went wrong. Please try again.' },
      { status: error.status || 500 }
    );
  }
}
```

### Stork.ai polling pattern

Stork video generation is async: create a job, then poll until complete. This requires a two-endpoint pattern:

```
POST /api/generate-video   → uploads assets, creates Stork job, returns { jobId }
GET  /api/video-status      → polls Stork with jobId, returns { status, videoUrl? }
```

The client calls POST once, then polls GET every 3 seconds until status is "completed" or "failed". This avoids holding a serverless function open for 90 seconds (which exceeds Vercel Hobby timeout).

## Base64 Audio Encoding for Navigation

Audio blobs (voice recordings, TTS output) must survive page navigation in the App Router. Store them in sessionStorage as base64 strings:

```typescript
// Encode before storing
const base64 = await blobToBase64(audioBlob);
sessionStorage.setItem('voiceClip', base64);

// Decode after retrieving
const base64 = sessionStorage.getItem('voiceClip');
const blob = base64ToBlob(base64, 'audio/wav');
```

Why base64: sessionStorage only accepts strings. Converting a Blob to a base64 data URL is the standard serialization path. The ~33% size overhead is acceptable for 15-second audio clips.

Why sessionStorage over localStorage: Voice data must not persist beyond the current tab session. localStorage survives tab close and browser restart — that violates our no-persistence principle.

## Error Handling Philosophy

This app processes grief. A crash or cryptic error during the experience is not just bad UX — it's emotionally harmful. Error handling is a first-class design concern.

### Graceful degradation chain

When a service fails, degrade rather than crash:

| Failure | Degradation | User sees |
|---------|-------------|-----------|
| Gemini fails | Show manual text input | "Write your own message instead" |
| Fish Audio clone fails | Skip clone, use default voice | "We'll use a gentle voice for the message" |
| Fish Audio TTS fails | Show text message only | "Here's the message — read it in their voice" |
| Stork.ai video fails | Deliver audio-only experience | Audio player with photo displayed, download audio |
| Stork.ai video timeout (>90s) | Same as video fail | Same audio-only fallback |

The fallback chain ensures the user always gets something. The worst case — all three external APIs fail — still shows them the text message they can read aloud themselves.

### Error message tone

Never:
- "Error 500" / "API rate limited" / "Request timeout"
- "Oops!" / "Uh oh!" / "Something broke!"
- "Contact support" (there is no support team)

Instead:
- "This is taking longer than expected. We're still working on it."
- "We weren't able to create the video this time, but you can listen to the audio message."
- "Something went wrong on our end. You can try again whenever you're ready."

## Testing Invariants

These are properties that must always hold, regardless of theme, language, or input:

- Generated messages: 20–500 characters (Fish Audio TTS limit)
- Theme IDs: always a valid `ThemeId` union type (`'wedding' | 'proud' | 'birthday' | 'bedtime' | 'goodbye'`)
- Language codes: always a valid `Language` type (14 supported languages)
- Voice sample duration: ≥ 10 seconds, ≤ 15 seconds for recordings (uploaded files may be longer)
- Photo file size: ≤ 10MB
- Consent: all 3 consent steps completed before any API call fires
- API keys: never present in client-side code or network responses
