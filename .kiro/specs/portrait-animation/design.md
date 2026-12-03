# Portrait Animation — Design

> Architecture for the Stork.ai talking-photo integration: upload pipeline, polling strategy, session handoff, and fallback rendering.

## System Flow

```
┌─────────────────┐     FormData (photo + audio)      ┌─────────────────────────────┐
│  Create Page     │ ──── POST /api/video/generate ──▶ │  Next.js API Route          │
│  (browser)       │                                    │  src/app/api/video/generate/ │
└────────┬────────┘                                    └──────────┬──────────────────┘
         │                                                        │
         │  setProgress("Bringing them to life...")               │  1. Upload photo bytes → Stork /api/v1/uploads → imageUrl
         │                                                        │  2. Upload audio bytes → Stork /api/v1/uploads → audioUrl
         │                                                        │  3. POST /api/v1/talking-photo { image_url, audio_url, aspect_ratio: "9:16" }
         │                                                        │  4. Poll status_url every 3s, max 90s
         │                                                        │
         │  { videoUrl, status }                                  ▼
         │◀────────────────────────────────────────────  Return videoUrl or null
         │
         ▼
   sessionStorage.setItem("echo-result", JSON.stringify({
     name, message, themeId, photoUrl, videoUrl   // videoUrl is null if failed/timed out
   }))
   sessionStorage.setItem("echo-audio-url", audioDataUrl)
         │
         ▼
   router.push("/result")
```

## API Route: `/api/video/generate/route.ts`

**Upload function** (`uploadToStork`):
- Accepts `Buffer` + content-type string
- POSTs raw bytes to `https://api.stork.ai/api/v1/uploads` with `Authorization: Bearer` and `Content-Type` headers
- Returns the `url` field from the JSON response
- Photo and audio uploads run in parallel via `Promise.all` to cut round-trip time in half

**Job creation:**
- POST to `https://api.stork.ai/api/v1/talking-photo` with JSON body:
  ```json
  { "image_url": "<stork-url>", "audio_url": "<stork-url>", "aspect_ratio": "9:16" }
  ```
- Includes `Idempotency-Key` header: `echo-{timestamp}-{random}` to prevent duplicate charges on retry
- Returns `{ id, status_url, status }` — status starts as `queued`

**Polling strategy:**
- Loop: `GET status_url` every 3,000 ms
- Break conditions: `status === "succeeded"` (return `video_url`), `status === "failed"` (return error), or elapsed > 90,000 ms (return `{ status: "processing", jobId, statusUrl }` for potential client-side follow-up)
- On success: response is `{ videoUrl: result.video_url, durationSeconds: result.duration_seconds, status: "succeeded" }`

**Cost model:**
- $0.20/min at 720p, billed per 10-second chunk, 5-credit minimum
- With `MAX_MESSAGE_WORDS = 50` (~12–15 sec audio), typical cost is 10 credits ($0.067)
- Production at 80 words (~20–25 sec audio) would cost ~15 credits ($0.10)

## In-Flight Storage

Files are **never stored on the Next.js server's filesystem**. The route handler:
1. Reads FormData files into `Buffer` via `arrayBuffer()`
2. Uploads raw bytes directly to Stork's temporary storage
3. Stork stores them in its own infra, returns a public URL
4. Stork auto-deletes uploaded assets after 24 hours
5. Generated video MP4 URLs expire after 30 days

## Session Transfer

The create page writes two sessionStorage entries before navigating:

| Key | Value | Purpose |
|---|---|---|
| `echo-result` | `{ name, message, themeId, photoUrl, videoUrl }` | Core echo data for result page. `videoUrl` is `string \| null`. |
| `echo-audio-url` | Base64 data URL of cloned voice MP3 | Audio fallback and download source. Stored separately due to size (~200–400 KB). |

## Result Page Rendering

### Video Mode (when `echoData.videoUrl` is truthy)

- `<video ref={videoRef} src={videoUrl} playsInline preload="auto">` renders inside the portrait container
- Play trigger: user clicks "Hear Their Voice" → `videoRef.current.play()`
- Event handlers on the video element:
  - `onplaying` → sets `isPlaying: true`, starts word-by-word message reveal
  - `onended` → sets `isPlaying: false`, reveals all remaining words
  - `onerror` → falls back to `playAudioOnly()` (graceful degradation even after video loads)
- Video contains its own audio track (Stork bakes the voice into the MP4), so no separate Audio element is needed

### Ken Burns Fallback (when `videoUrl` is null)

- Photo rendered inside a Framer Motion `<motion.div>` with Ken Burns keyframes:
  ```
  scale: [1, 1.08, 1.04, 1.1, 1.06]
  x: [0, 4, -2, 3, 0]
  y: [0, -3, 2, -4, 0]
  duration: 15s, repeat: Infinity, ease: easeInOut
  ```
- Cloned voice plays via `new Audio(audioDataUrl)` with identical `onplay`/`onended` event wiring
- Light-sweep gradient overlay (`linear-gradient` with theme color at 8% opacity) animates over the photo during playback
- When still (not playing): photo renders at static `scale: 1, x: 0, y: 0` with 1-second transition

## Error Handling

| Scenario | Behavior |
|---|---|
| `STORK_API_KEY` not configured | Route returns 500. Create page skips video, navigates with `videoUrl: null`. |
| Stork upload fails (network/4xx/5xx) | Route throws, caught by try/catch, returns 500. Create page falls back. |
| Stork job status `failed` | Route returns 502 with error message. Create page falls back. |
| Polling exceeds 90s | Route returns `{ status: "processing" }`. Create page treats as no video. |
| Video element `onerror` on result page | Calls `playAudioOnly()` — degrades to Ken Burns + audio. |
| No audio URL in sessionStorage | Result page shows message text immediately with all words visible. |
