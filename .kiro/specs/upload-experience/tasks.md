# Upload Experience — Tasks

> Implementation tasks for the create page: media capture, form, theme selection, and processing pipeline.
> All tasks complete. Requirement traceability included.

---

- [x] 1. Build `UploadPicker` dropdown component for photo upload (upload file + camera capture)
  > Reusable component with trigger area, dropdown menu, opacity-0 file input overlay.
  > Photo mode: `accept="image/*"`, options are "📁 Upload Photo" and "📸 Take Photo".
  > Outside-click handler closes dropdown. Mutual exclusion with voice picker via `openPicker` state.
  > **Traces:** REQ-UE-001, REQ-UE-002

- [x] 2. Build `CameraModal` with `getUserMedia` → canvas capture → File blob
  > Requests camera: `{ video: { facingMode: "environment", width: 1280, height: 960 } }`.
  > Live preview in `<video>` element. Capture via `canvas.drawImage` → `canvas.toBlob(_, "image/jpeg", 0.9)`.
  > Output: `File("camera-photo.jpg", "image/jpeg")`. Cleanup: stops all stream tracks on close/unmount.
  > Permission denial shows error message in modal.
  > **Traces:** REQ-UE-002

- [x] 3. Build `UploadPicker` dropdown component for voice upload (upload file + record)
  > Voice mode: `accept="audio/*,video/*"`, options are "📁 Upload Audio File" and "⏺️ Record Voice".
  > Same dropdown architecture as photo picker. Accepts MP3, WAV, M4A, OGG, WebM, MP4, MOV.
  > **Traces:** REQ-UE-003, REQ-UE-004

- [x] 4. Build `RecorderModal` with MediaRecorder API, 15s max auto-stop, visual countdown
  > Records via `MediaRecorder(stream, { mimeType: "audio/webm" })` with 100ms chunk intervals.
  > Timer: `setInterval` every 1000ms, displayed as `M:SS`.
  > Progress bar: `width = (seconds / 15) * 100%`, turns red at 12s+.
  > Countdown text: "Recording... Ns left" → "Stopping in Ns..." in final 3 seconds.
  > Audio visualizer: 12 animated bars with random heights and pulse animation.
  > Auto-stop: `useEffect` fires `stopRecording()` when `seconds >= MAX_RECORD_SECONDS (15)`.
  > Output: `Blob("audio/webm")` with filename `recording-{timestamp}.webm`.
  > **Traces:** REQ-UE-005

- [x] 5. Build form layout: name input, relationship select, language select, memories input
  > Name: text input, `col-span-3`, required (empty disables Create button).
  > Relationship: `<select>` with 11 options: father, mother, grandfather, grandmother, son,
  > daughter, brother, sister, spouse, friend, other. `col-span-2`.
  > Language: `<select>` with 14 languages showing `nativeLabel (label)`. `col-span-2`.
  > Memories: text input, `col-span-3`, optional (defaults to "cherished family memories" in API).
  > **Traces:** REQ-UE-008 (compact grid layout fits viewport)

- [x] 6. Build 5-theme selector as 5-column grid with active glow effects
  > `grid grid-cols-5 gap-2`. Each button shows icon + label.
  > Active state: accent-color fill (15% opacity), accent-color border (50%), outer glow shadow.
  > Active button has radial-gradient overlay for "lit from above" effect.
  > Sidebar reacts to `activeTheme.accentColor` (gradient, orbs, photo border, name color).
  > Default theme: `"wedding"` (overridden by `?theme=` URL param if present).
  > **Traces:** REQ-UE-008

- [x] 7. Build consent checkbox with single consolidated consent flow
  > Single checkbox: "I have the rights to this voice & image and consent to AI processing."
  > `canCreate` guard: `photoFile && voiceBlob && name.trim().length > 0 && consent`.
  > Create button disabled (opacity + pointer-events-none) when guard is false.
  > **Traces:** REQ-UE-006

- [x] 8. Build left sidebar with atmospheric preview panel
  > 340px fixed width, hidden below `lg` breakpoint.
  > Photo frame: 192×192px rounded-2xl with animated glow border (pulsing box-shadow in accent color).
  > Name display: Playfair Display serif font in accent color.
  > Theme label: uppercase tracking-[0.25em] in gray-500.
  > Voice status: green "Voice ready" badge or gray italic "Upload or record voice to continue".
  > Background: radial gradients + 2 floating orbs with slow breathing motion (framer-motion).
  > Progress/error messages render here during processing.
  > Privacy note: "🔒 Files never stored" fixed to bottom.
  > **Traces:** REQ-UE-007, REQ-UE-008

- [x] 9. Implement sequential API call chain in `handleCreate()` with progress updates
  > Step 1: `POST /api/generate` → "Writing their message..."
  > Step 2: `POST /api/voice/clone` (FormData: voice blob + name) → "Cloning their voice..."
  > Step 3: `POST /api/voice/speak` (JSON: text + voiceId) → "Making them speak..."
  > Step 4: `POST /api/video/generate` (FormData: photo + audio) → "Bringing them to life..."
  > Steps 1-3 throw on failure (error shown in sidebar). Step 4 caught silently (audio-only fallback).
  > **Traces:** REQ-UE-007

- [x] 10. Implement session transfer to result page via sessionStorage
  > `echo-result`: JSON with name, message text, themeId, photoUrl (ObjectURL), videoUrl (nullable).
  > `echo-audio-url`: base64 data URL of the speech audio blob (survives page navigation).
  > `router.push("/result")` after sessionStorage is written.
  > **Traces:** REQ-UE-007 (pipeline completion)
