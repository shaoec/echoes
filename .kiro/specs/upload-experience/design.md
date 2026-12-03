# Upload Experience — Design

> Technical design for the create page: layout architecture, component decomposition,
> media capture, form state management, API orchestration, and session transfer.

---

## 1. Split Layout Architecture

```
┌──────────────────────────────────────────────────────────┐
│ h-screen w-screen overflow-hidden bg-[#080510] flex      │
│                                                          │
│ ┌──────────────┐ ┌──────────────────────────────────┐    │
│ │  LEFT SIDEBAR │ │        RIGHT PANEL               │    │
│ │  w-[340px]    │ │        flex-1                     │    │
│ │  flex-shrink-0│ │                                   │    │
│ │               │ │  ┌─ Top bar (logo + tagline) ──┐ │    │
│ │  Photo frame  │ │  │ 🕯️ Echoes from Beyond       │ │    │
│ │  192×192px    │ │  └─────────────────────────────┘ │    │
│ │  rounded-2xl  │ │                                   │    │
│ │               │ │  ┌─ Form (max-w-lg, centered) ─┐ │    │
│ │  "Their Name" │ │  │ [📷 Photo] [🎤 Voice]       │ │    │
│ │  Theme label  │ │  │ [Name ___________] [Rel ▾]  │ │    │
│ │               │ │  │ [Lang ▾] [Memories ________] │ │    │
│ │  Voice status │ │  │ [💍] [🌟] [🎂] [👻] [🕯️]  │ │    │
│ │  (ready/not)  │ │  │ [☐ Consent] [Create Echo ▶] │ │    │
│ │               │ │  └──────────────────────────────┘ │    │
│ │  Progress/    │ │                                   │    │
│ │  Error msgs   │ │                                   │    │
│ │               │ │                                   │    │
│ │  🔒 Privacy   │ │                                   │    │
│ └──────────────┘ └──────────────────────────────────┘    │
└──────────────────────────────────────────────────────────┘
```

**Left sidebar** (`hidden lg:flex`): Atmospheric preview panel. Shows photo with animated glow border
(color matches active theme's `accentColor`), the name, theme label, voice ready status, and
progress/error messages during processing. Background uses radial gradients and floating orbs
for a "ghostly" atmosphere. Privacy note fixed to bottom.

**Right panel** (`flex-1`): Contains the top bar and vertically centered form. The form is
`max-w-lg` with `space-y-4` spacing — compact enough to fit in one viewport without scrolling.

**Responsive:** Below `lg` (1024px), the sidebar is hidden. The form fills the full width.
Progress and errors render inline within the form on mobile.

---

## 2. Upload Picker Component

The `UploadPicker` is a reusable dropdown component used for both photo and voice upload areas.

### Architecture

```
UploadPicker
├── Trigger area (click to toggle dropdown)
│   ├── Empty state: icon + label + "upload or camera/record"
│   └── Has-file state: ✅ + filename + "tap to change"
├── Dropdown (AnimatePresence, absolute positioned)
│   ├── Option 1: "📁 Upload Photo/Audio File"
│   │   └── <input type="file" opacity-0 absolute overlay>
│   └── Option 2: "📸 Take Photo" / "⏺️ Record Voice"
│       └── onClick → open CameraModal / RecorderModal
└── Outside-click handler (close dropdown)
```

### Why the opacity-0 file input overlay?

Programmatic `fileInput.click()` is unreliable:
- **iOS Safari:** Blocks programmatic clicks that aren't in the same call stack as a user gesture
- **Some Android WebViews:** Require the click to originate from the actual `<input>` element

The opacity-0 overlay makes the entire dropdown row a valid click target for the native file input,
while the visible text below it describes the action. This is a well-established browser compatibility
pattern used by Dropbox, Google Drive, and most file upload UIs.

### Mutual exclusion

Only one picker dropdown is open at a time, controlled by `openPicker` state (`"photo" | "voice" | null`).
This prevents UI clutter and avoids a confusing state where both dropdowns overlap.

---

## 3. Camera Modal

```typescript
CameraModal({ onCapture: (file: File) => void, onClose: () => void })
```

### Flow

1. `useEffect` → `navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment", width: 1280, height: 960 } })`
2. Stream assigned to `<video>` element, plays live preview
3. User clicks capture button (white circle, 64×64px)
4. `canvas.drawImage(videoRef)` → `canvas.toBlob(_, "image/jpeg", 0.9)` → `new File([blob], "camera-photo.jpg")`
5. Stream tracks stopped, modal closes, file passed to parent

### Error handling
- Camera permission denied → shows error text in modal
- Cleanup: `useEffect` return stops all tracks if component unmounts before capture

### Why canvas capture instead of `ImageCapture` API?
`ImageCapture` has poor browser support (no Firefox, limited Safari). The canvas approach works
everywhere and gives us control over output format and quality.

---

## 4. Recorder Modal

```typescript
RecorderModal({ onRecorded: (blob: Blob, name: string) => void, onClose: () => void })
```

### Flow

1. User clicks record button (purple circle, 80×80px)
2. `getUserMedia({ audio: true })` → `MediaRecorder(stream, { mimeType: "audio/webm" })`
3. `ondataavailable` collects chunks (100ms intervals)
4. Timer increments every 1000ms via `setInterval`
5. Progress bar fills: `width = (seconds / 15) * 100%`
6. At `seconds >= 15`: auto-stop fires, chunks assembled into `Blob`, stream tracks stopped

### Visual feedback during recording

```
Timer:     0:12
Progress:  ████████████░░░░ (purple, turns red at 12s+)
Label:     "Recording... 3s left"  →  "Stopping in 2s..."
Bars:      12 animated purple bars with random heights (pulse animation)
Button:    Red with white square (stop icon)
```

### Auto-stop implementation

```typescript
useEffect(() => {
  if (recording && seconds >= MAX_RECORD_SECONDS) {
    stopRecording();
  }
}, [recording, seconds, stopRecording]);
```

The `useEffect` dependency on `seconds` means auto-stop fires on the first render after
`seconds` reaches 15 — typically within 1 second of the actual 15-second mark.

### Why `audio/webm`?

It's the only format universally supported by `MediaRecorder` across Chrome, Firefox, Edge,
and Safari 14.3+. Fish Audio accepts WebM for voice cloning. MP3 encoding is not natively
available in `MediaRecorder`.

---

## 5. Theme Selector

5-column grid of theme buttons with dynamic styling based on the active theme.

```
┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐ ┌─────┐
│  💍 │ │  🌟 │ │  🎂 │ │  👻 │ │  🕯️ │
│Wed..│ │Pro..│ │Bir..│ │Bed..│ │Last.│
└─────┘ └─────┘ └─────┘ └─────┘ └─────┘
```

### Active state styling

```typescript
{
  backgroundColor: `${accentColor}15`,     // 15% opacity fill
  border: `1.5px solid ${accentColor}50`,  // 50% opacity border
  color: accentColor,                       // Icon + label in accent color
  boxShadow: `0 0 20px ${accentColor}15`,  // Outer glow
}
```

Active theme also renders a `radial-gradient` overlay from the top for a "lit from above" effect.

### Sidebar reactive color

The left sidebar's background gradient, glow orbs, photo frame border, and name text color
all react to `activeTheme.accentColor`. Changing the theme instantly transforms the entire
left panel's atmosphere.

---

## 6. Form State Management

All state lives in `useState` hooks on the `CreateInner` component. No external state library.

```typescript
// Media
const [photoFile, setPhotoFile] = useState<File | null>(null);
const [photoPreview, setPhotoPreview] = useState<string | null>(null);
const [voiceBlob, setVoiceBlob] = useState<Blob | null>(null);
const [voiceName, setVoiceName] = useState("");

// Form fields
const [name, setName] = useState("");
const [relationship, setRelationship] = useState<Relationship>("father");
const [language, setLanguage] = useState<Language>("en");
const [memories, setMemories] = useState("");
const [themeId, setThemeId] = useState<ThemeId>("wedding");

// UX state
const [consent, setConsent] = useState(false);
const [isGenerating, setIsGenerating] = useState(false);
const [progress, setProgress] = useState("");
const [error, setError] = useState<string | null>(null);

// Modal state
const [showCamera, setShowCamera] = useState(false);
const [showRecorder, setShowRecorder] = useState(false);
const [openPicker, setOpenPicker] = useState<"photo" | "voice" | null>(null);
```

### Create button guard

```typescript
const canCreate = photoFile && voiceBlob && name.trim().length > 0 && consent;
```

All four conditions must be true. The button renders with reduced opacity and `pointer-events-none`
when `canCreate` is false.

### Theme from URL

`useSearchParams().get("theme")` allows deep-linking to a pre-selected theme
(e.g., `/create?theme=bedtime`). Set on mount via `useEffect`.

---

## 7. API Call Chain (Sequential Processing)

The `handleCreate()` function executes 4 API calls sequentially. Each step depends on the
output of the previous step.

```
┌─────────────┐    ┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│ /api/generate│───→│/api/voice/   │───→│/api/voice/   │───→│/api/video/   │
│              │    │clone         │    │speak         │    │generate      │
│ → msgData    │    │ → cloneData  │    │ → audioBlob  │    │ → videoUrl   │
│   .text      │    │   .voiceId   │    │              │    │  (optional)  │
└─────────────┘    └──────────────┘    └──────────────┘    └──────────────┘
```

### Error handling strategy

| Step | On failure | Behavior |
|---|---|---|
| `/api/generate` | `throw` | Shows error, stops pipeline |
| `/api/voice/clone` | `throw` | Shows error, stops pipeline |
| `/api/voice/speak` | `throw` | Shows error, stops pipeline |
| `/api/video/generate` | `catch` silently | Continues with `videoUrl = null`, audio-only fallback |

**Why video is optional:** Video generation (Stork talking-head API) is expensive, slow,
and has lower reliability than the other steps. The core product promise is "hear their voice"
— the animated portrait is a bonus. A failed video should not block the entire echo.

---

## 8. Session Transfer to Result Page

After processing completes, the echo data is transferred to the `/result` page via `sessionStorage`:

### `echo-result` (JSON string)

```typescript
sessionStorage.setItem("echo-result", JSON.stringify({
  name: string,
  message: string,        // The generated text
  themeId: ThemeId,
  photoUrl: string,       // ObjectURL from photo upload
  videoUrl: string | null // Stork video URL, or null if video failed
}));
```

### `echo-audio-url` (base64 data URL)

```typescript
// Convert blob to base64 data URL so it survives page navigation
const audioDataUrl = await new Promise<string>((resolve) => {
  const reader = new FileReader();
  reader.onloadend = () => resolve(reader.result as string);
  reader.readAsDataURL(audioBlob);
});
sessionStorage.setItem("echo-audio-url", audioDataUrl);
```

### Why sessionStorage instead of URL params or global state?

| Option | Problem |
|---|---|
| URL params | Audio blob can't be serialized to URL; message text may exceed URL length limits |
| Global state (Zustand/Context) | Lost on hard refresh; adds dependency for a single page transition |
| sessionStorage | Survives client-side navigation, cleared on tab close, no extra dependencies |
| localStorage | Persists beyond session — biometric data should not linger |

### Why base64 for audio?

ObjectURLs (`URL.createObjectURL`) are revoked when the page navigates. The audio blob must
survive the `/create` → `/result` page transition. Base64 encoding in a data URL is the only
way to persist a blob in sessionStorage. The ~33% size overhead is acceptable for a 15-second
WebM file (~50KB → ~67KB base64).

---

## 9. File Map

```
src/app/create/page.tsx                — CreatePage, CreateInner, CameraModal, RecorderModal, UploadPicker
src/components/create/photo-uploader.tsx  — (legacy, replaced by inline UploadPicker)
src/components/create/voice-uploader.tsx  — (legacy, replaced by inline UploadPicker)
src/components/create/context-form.tsx    — (legacy, replaced by inline form)
src/components/create/theme-selector.tsx  — (legacy, replaced by inline grid)
src/components/create/consent-flow.tsx    — (legacy, replaced by inline checkbox)
src/types/echo.ts                        — EchoInput, Relationship, Language, ThemeId types
src/config/themes.ts                     — THEMES array, MAX_MESSAGE_WORDS
src/config/languages.ts                  — LANGUAGES array
```

**Note:** The create page consolidates what were originally separate components into a single
file (`create/page.tsx`). The legacy component files in `src/components/create/` may still
exist but are not imported. This consolidation was done to simplify prop threading and state
management for a page with this many interdependent UI elements.
