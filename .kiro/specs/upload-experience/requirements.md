# Upload Experience — Requirements

> Specification for the create page: photo upload, voice capture, form inputs, theme selection,
> and the processing pipeline that turns user inputs into an echo.
> The create page is a single-viewport split layout — no wizard steps, no scrolling.

---

## REQ-UE-001: Photo Upload Formats and Size

**Type:** Ubiquitous

The system SHALL accept photo uploads in JPEG, PNG, and WebP formats with a maximum file size
of 10MB. The file input SHALL use `accept="image/*"` to allow any image format the browser
recognizes, while the UI guidance communicates the recommended formats.

**Rationale:** 10MB covers high-resolution phone photos (iPhone 15 Pro max ~7MB for HEIC,
~12MB for ProRAW — but ProRAW is rare). WebP support ensures modern screenshots and web images
work. The `image/*` accept attribute is intentionally broad to avoid rejecting valid images
that happen to have unusual MIME types.

**Acceptance criteria:**
- File input uses `accept="image/*"`
- Files over 10MB show a validation error (not currently enforced client-side — future work)
- Uploaded photo generates an `ObjectURL` preview in the left sidebar

---

## REQ-UE-002: Photo Upload Options (Upload or Camera)

**Type:** Event-driven

WHEN the user clicks the photo upload area, the system SHALL display a dropdown with two options:
1. **Upload Photo** — triggers the browser's native file picker (`<input type="file">`)
2. **Take Photo** — opens a camera modal using `getUserMedia()`

**Rationale:** A dropdown picker with an invisible file input overlay (opacity-0, full-width)
was chosen over separate buttons because it maintains a compact layout within the single-viewport
constraint. The invisible overlay technique is a browser compatibility workaround — programmatic
`input.click()` is unreliable on iOS Safari and some Android browsers.

**Acceptance criteria:**
- Dropdown appears on click/tap with two clearly labeled options
- "Upload Photo" triggers native file browser (via opacity-0 `<input>` overlay)
- "Take Photo" opens the `CameraModal` component
- Only one picker dropdown is open at a time (photo or voice, not both)
- Dropdown closes on outside click

---

## REQ-UE-003: Voice Upload Formats and Size

**Type:** Ubiquitous

The system SHALL accept voice uploads in MP3, WAV, M4A, OGG, and WebM audio formats with a
maximum file size of 25MB. The file input SHALL use `accept="audio/*,video/*"` to also accept
video files (users often have voice recordings embedded in video).

**Rationale:** 25MB covers up to ~10 minutes of uncompressed WAV, which is far more than the
15-second minimum needed for voice cloning. The `video/*` accept is intentional — users sometimes
only have a video of their loved one and want to extract the voice from it. Fish Audio's clone
API accepts both audio and video inputs.

**Acceptance criteria:**
- File input uses `accept="audio/*,video/*"`
- Accepted: .mp3, .wav, .m4a, .ogg, .webm, .mp4, .mov
- Files over 25MB show a validation error (not currently enforced client-side — future work)

---

## REQ-UE-004: Voice Upload Options (Upload or Record)

**Type:** Event-driven

WHEN the user clicks the voice upload area, the system SHALL display a dropdown with two options:
1. **Upload Audio File** — triggers the browser's native file picker
2. **Record Voice** — opens a recorder modal using `MediaRecorder` API

**Rationale:** Many users won't have a saved audio file of their loved one but can record
themselves reading a phrase in that person's voice cadence, or play a voicemail through the
microphone. The recorder provides a zero-friction capture path.

**Acceptance criteria:**
- Dropdown appears on click/tap with two clearly labeled options
- "Upload Audio File" triggers native file browser (via opacity-0 `<input>` overlay)
- "Record Voice" opens the `RecorderModal` component
- Dropdown follows the same single-open and outside-click-close behavior as photo picker

---

## REQ-UE-005: Voice Recording with Auto-Stop and Countdown

**Type:** Event-driven + State-driven

WHEN the user starts a voice recording, the system SHALL:
1. Request microphone permission via `navigator.mediaDevices.getUserMedia({ audio: true })`
2. Begin recording using `MediaRecorder` API with `mimeType: "audio/webm"`
3. Display a real-time countdown timer showing remaining seconds
4. Display a progress bar that fills from left to right over 15 seconds

WHILE recording is active AND the elapsed time reaches 15 seconds (`MAX_RECORD_SECONDS`),
the system SHALL automatically stop the recording, assemble the recorded chunks into a
single `Blob`, and pass it to the parent form state.

**Rationale:** 15 seconds is the optimal voice sample length for Fish Audio's cloning model —
long enough for vocal characteristic extraction, short enough to keep the interaction quick.
Auto-stop prevents users from accidentally recording minutes of audio that would waste bandwidth
on upload. The countdown creates urgency and helps users plan what to say.

**Acceptance criteria:**
- Timer displays as `M:SS` format (e.g., `0:12`)
- Progress bar width: `(seconds / 15) * 100%`
- Progress bar turns red in the final 3 seconds with text "Stopping in Ns..."
- Recording auto-stops at exactly 15 seconds
- Recorded blob has MIME type `audio/webm`
- Visual audio level indicator (12 animated bars) shows during recording
- Microphone permission denial shows clear error message

---

## REQ-UE-006: Consent Confirmation

**Type:** Event-driven

WHEN the user has not checked the consent checkbox, the Create button SHALL remain disabled
(visually grayed out, `pointer-events-none`). The consent label SHALL read:
"I have the rights to this voice & image and consent to AI processing."

**Rationale:** Echoes processes biometric data (voice for cloning, face for animation).
A single consolidated consent checkbox replaces the previous 3-checkbox flow to reduce friction
while still meeting the core legal requirement: informed consent for biometric processing.
The text explicitly names "voice," "image," and "AI processing" to satisfy BIPA-style notice requirements.

**Acceptance criteria:**
- Single checkbox, unchecked by default
- Create button disabled until: photo uploaded AND voice uploaded AND name entered AND consent checked
- Consent text visible at all viewport sizes
- Checkbox uses `accent-purple-500` to match the brand

---

## REQ-UE-007: Processing Progress Feedback

**Type:** State-driven

WHILE the system is processing the echo creation request, the system SHALL display step-by-step
progress messages in the left sidebar, updating as each API call completes:

1. `"Writing their message..."` — during `POST /api/generate`
2. `"Cloning their voice..."` — during `POST /api/voice/clone`
3. `"Making them speak..."` — during `POST /api/voice/speak`
4. `"Bringing them to life..."` — during `POST /api/video/generate`

Each progress message SHALL be accompanied by a spinning indicator. The form SHALL be disabled
(non-interactive) during processing to prevent duplicate submissions.

**Rationale:** The full pipeline takes 15-30 seconds. Without progress feedback, users assume
the app is broken and refresh. The poetic step names ("Bringing them to life") maintain the
product's emotional tone even during technical processing. Video generation (step 4) is
optional — if it fails, the echo still works with audio only.

**Acceptance criteria:**
- Progress text updates sequentially as each step begins
- Spinner animation is visible alongside the text
- Error state shows red-bordered message in the sidebar with the error text
- Video generation failure is caught silently (audio-only fallback, no error shown to user)

---

## REQ-UE-008: Single-Viewport Layout

**Type:** Ubiquitous

The create page SHALL fit within a single viewport with no vertical scrolling required on
desktop screens (≥1024px width). On screens below `lg` breakpoint, the left sidebar SHALL be
hidden and the form SHALL fill the full width.

**Rationale:** The single-viewport constraint forces information density and eliminates the
"scroll to find the submit button" problem. The split layout (sidebar + form) creates a
visual hierarchy: left = emotional context (photo, name, status), right = actions (inputs, buttons).
This separation keeps the form focused while the sidebar provides ambient feedback.

**Acceptance criteria:**
- `h-screen w-screen overflow-hidden` on the outer container
- Left sidebar: `hidden lg:flex w-[340px] flex-shrink-0`
- Right panel: `flex-1` with vertically centered form content
- No `overflow-y: scroll` on any container
- Form `max-w-lg` with `space-y-4` spacing fits within viewport

---

## Traceability Matrix

| Requirement | Implementation | Verified By |
|---|---|---|
| REQ-UE-001 | `UploadPicker` component, `accept="image/*"` | Manual: upload JPEG, PNG, WebP |
| REQ-UE-002 | `UploadPicker` dropdown + `CameraModal` | Manual: test both paths |
| REQ-UE-003 | `UploadPicker` component, `accept="audio/*,video/*"` | Manual: upload MP3, WAV, WebM |
| REQ-UE-004 | `UploadPicker` dropdown + `RecorderModal` | Manual: test both paths |
| REQ-UE-005 | `RecorderModal`, `MAX_RECORD_SECONDS = 15` | Manual: record, verify auto-stop |
| REQ-UE-006 | `consent` state + `canCreate` guard | Manual: verify button disabled without consent |
| REQ-UE-007 | `progress` state in `handleCreate()` | Manual: observe progress during creation |
| REQ-UE-008 | Tailwind classes on outer `div` | Visual: verify no scroll on 1024px+ |
