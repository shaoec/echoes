# Portrait Animation — Tasks

## Completed

- [x] Task 1: Create `uploadToStork` helper function in `/api/video/generate/route.ts` that POSTs raw bytes to `https://api.stork.ai/api/v1/uploads` with Bearer auth and content-type headers, returns the `url` field from response JSON (REQ-PA-001)

- [x] Task 2: Implement `POST /api/video/generate` route with full upload→create→poll flow: accept FormData with `photo` and `audio` files, upload both to Stork via parallel `Promise.all`, submit talking-photo job with `aspect_ratio: "9:16"` and idempotency key, poll `status_url` at 3-second intervals up to 90 seconds (REQ-PA-001, REQ-PA-005)

- [x] Task 3: Add `progress` state variable and "Bringing them to life..." indicator in the create page, displayed from the moment `/api/video/generate` POST is dispatched until the response resolves (REQ-PA-002)

- [x] Task 4: Store `videoUrl` (string or null) in `echo-result` sessionStorage JSON alongside `name`, `message`, `themeId`, and `photoUrl` before navigating to `/result`. Store cloned voice audio data URL separately in `echo-audio-url` (REQ-PA-003)

- [x] Task 5: Implement Ken Burns fallback in result page: when `echoData.videoUrl` is null, render photo inside Framer Motion `<motion.div>` with scale keyframes `[1, 1.08, 1.04, 1.1, 1.06]`, x/y drift, and light-sweep gradient overlay during audio playback (REQ-PA-004)

- [x] Task 6: Add `<video ref={videoRef}>` element in result page portrait container with `playsInline`, `preload="auto"`, and event handlers: `onplaying` starts word reveal + sets `isPlaying`, `onended` reveals all words, `onerror` falls back to `playAudioOnly()` (REQ-PA-003, REQ-PA-004)

- [x] Task 7: Add "Download Video" button on result page that creates an anchor element with `href={videoUrl}` and `download="echo-{name}-video.mp4"`, rendered only when `echoData.videoUrl` is truthy, styled with theme accent color (REQ-PA-006)

- [x] Task 8: Set `aspect_ratio: "9:16"` in the Stork talking-photo request body and confirm video element uses `object-cover` class in the portrait container (REQ-PA-005)

## Remaining

- [ ] Task 9: Add Stork API key rotation — read `STORK_API_KEY_BACKUP` from env, retry the full upload→create flow with the backup key when the primary key returns 401 or 429, log which key was used (resilience, not tied to a specific requirement)
