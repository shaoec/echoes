# Portrait Animation — Requirements

> Feature: Generate a talking-head video from a user's uploaded photo and cloned voice audio using Stork.ai's talking-photo API, with graceful degradation to Ken Burns photo animation when video generation is unavailable or fails.

## REQ-PA-001: Stork Talking-Photo Pipeline

**Type:** Event-driven

When the create page has both a validated photo (JPEG/PNG, ≤5 MB) and cloned voice audio (MP3 blob from Fish Audio),
the system shall upload both files to Stork temporary storage via `POST /api/v1/uploads` (raw bytes, `Authorization: Bearer`),
then submit a talking-photo job via `POST /api/v1/talking-photo` with the returned `image_url` and `audio_url`,
then poll the job `status_url` at 3-second intervals until the status resolves to `succeeded` or `failed`.

**Rationale:** Stork's upload→create→poll pattern requires two storage uploads before job creation. Files are uploaded as raw byte streams with content-type headers, not multipart form data. Stork deletes uploaded assets after 24 hours.

**Acceptance criteria:**
- Photo and audio are uploaded via parallel `Promise.all` calls to minimize latency
- The talking-photo request includes an `Idempotency-Key` header to prevent duplicate jobs on network retries
- The API route returns `{ videoUrl, durationSeconds, status: "succeeded" }` on success

---

## REQ-PA-002: Generation Progress Indicator

**Type:** State-driven

While the Stork talking-photo job is in progress (status `queued` or `running`),
the system shall display a progress indicator on the create page with the text "Bringing them to life..." and a loading animation.

**Rationale:** Stork video generation typically takes 15–60 seconds. Users need clear feedback that work is happening, not that the app has frozen.

**Acceptance criteria:**
- Progress text appears immediately after the `/api/video/generate` POST is dispatched
- The indicator uses the `progress` state variable in the create page component
- Progress persists until the fetch resolves (success, failure, or timeout)

---

## REQ-PA-003: Video URL Session Transfer

**Type:** Event-driven

When the Stork API returns status `succeeded` with a `video_url`,
the system shall store the video URL in the `echo-result` sessionStorage JSON object alongside `name`, `message`, `themeId`, and `photoUrl` before navigating to the result page.

**Rationale:** The result page renders in a separate route (`/result`). sessionStorage is the transfer mechanism — no server-side session, no database. The video URL is a Stork-hosted MP4 that expires after 30 days.

**Acceptance criteria:**
- `sessionStorage.getItem("echo-result")` returns a JSON object with a `videoUrl` string property when video generation succeeds
- `videoUrl` is `null` (not absent) when video generation fails or is skipped, so the result page can distinguish "failed" from "never attempted"

---

## REQ-PA-004: Ken Burns Fallback on Failure or Timeout

**Type:** Unwanted behavior

If the Stork API returns status `failed`, or if polling exceeds 90 seconds without reaching `succeeded`,
the system shall fall back to an audio-only experience where the result page plays the cloned voice audio over a Ken Burns photo animation (Framer Motion `scale` keyframes 1→1.08→1.04→1.1→1.06 with `x`/`y` drift, 15-second loop).

**Rationale:** Video generation is a best-effort enhancement. The core emotional experience — hearing the loved one's voice over their photo — must always work. The 90-second timeout balances wait tolerance against Stork's typical 15–60 second processing window.

**Acceptance criteria:**
- When `/api/video/generate` returns a non-succeeded status, the create page still navigates to `/result` with `videoUrl: null`
- The result page detects `videoUrl === null` and renders a `<motion.div>` with Ken Burns keyframe animation wrapping the photo `<img>`
- A light-sweep gradient overlay animates over the photo during audio playback

---

## REQ-PA-005: Portrait Aspect Ratio and Resolution

**Type:** Ubiquitous

The system shall request 9:16 portrait aspect ratio at 720p resolution in the Stork talking-photo job payload via `aspect_ratio: "9:16"`.

**Rationale:** 9:16 matches the mobile-first full-screen result page layout. 720p keeps Stork costs at $0.20/min (billed per 10-second chunk, 5-credit minimum) while maintaining visual quality for the portrait frame.

**Acceptance criteria:**
- The `POST /api/v1/talking-photo` request body includes `"aspect_ratio": "9:16"`
- The result page video element renders with `object-cover` to fill the portrait container without letterboxing

---

## REQ-PA-006: Video Download

**Type:** Event-driven

When the user clicks "Download Video" on the result page and a Stork `videoUrl` exists,
the system shall create an anchor element with `href` set to the Stork MP4 URL and `download` attribute set to `echo-{name}-video.mp4`, then trigger a click to initiate the browser download.

**Rationale:** Stork-hosted MP4 URLs are direct-access with no auth required, so a simple anchor download works without proxying through our server. The URL expires after 30 days.

**Acceptance criteria:**
- The "Download Video" button only renders when `echoData.videoUrl` is truthy
- The downloaded file is named `echo-{name}-video.mp4`
- The button is visually consistent with the theme accent color and styled identically to "Play Again"
