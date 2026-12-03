# Playback Experience — Requirements

> Feature: A cinematic, full-screen result page that plays the generated echo — Stork talking-head video or Ken Burns photo animation with cloned voice — reveals the AI-written message word-by-word synchronized with playback, and offers download/replay actions after completion.

## REQ-PE-001: Session Data Retrieval

**Type:** Event-driven

When the result page mounts, the system shall retrieve the echo payload from `sessionStorage.getItem("echo-result")` (JSON containing `name`, `message`, `themeId`, `photoUrl`, `videoUrl`) and the cloned voice audio from `sessionStorage.getItem("echo-audio-url")` (base64 data URL).

**Rationale:** The create page writes these two entries before navigating to `/result`. There is no server-side session or database — sessionStorage is the sole data transfer mechanism between routes. Separating the audio data URL from the main JSON avoids a single oversized storage entry.

**Acceptance criteria:**
- The page parses `echo-result` JSON into component state on first render via `useEffect`
- The audio data URL is stored in a separate `audioUrl` state variable
- Both reads happen in a single `useEffect` with `router` as the dependency

---

## REQ-PE-002: Missing Data Redirect

**Type:** Unwanted behavior

If `sessionStorage.getItem("echo-result")` returns null (direct URL access, expired session, or cleared storage), the system shall redirect the user to `/create` via `router.push("/create")`.

**Rationale:** The result page cannot render without echo data. Rather than showing a broken state or error, redirecting to create lets the user start fresh. This also prevents bookmarking the result URL as a stable link.

**Acceptance criteria:**
- The redirect fires inside the same `useEffect` that reads session data, before any state is set
- No flash of broken UI — the page shows a centered loading spinner (`border-purple-500` ring animation) while session data is being read

---

## REQ-PE-003: Stork Video Playback

**Type:** Event-driven

When the user presses "Hear Their Voice" and `echoData.videoUrl` is a non-null string, the system shall play the Stork-generated MP4 via a `<video>` element with `ref={videoRef}`, resetting `currentTime` to 0 before calling `play()`.

**Rationale:** The Stork MP4 contains both the talking-head animation and the cloned voice audio baked into a single track. No separate Audio element is needed. Using a ref allows imperative play/pause control and event binding for synchronizing the word reveal.

**Acceptance criteria:**
- The video element has `playsInline` and `preload="auto"` attributes for mobile compatibility
- `videoRef.current.play()` is called after setting `currentTime = 0`
- If `play()` rejects (autoplay policy, codec error), the system falls through to `playAudioOnly()` as a graceful degradation path
- The `onplaying` event sets `isPlaying: true` and `hasPlayed: true`, then starts the word reveal timer
- The `onended` event sets `isPlaying: false` and reveals all remaining words
- The `onerror` event reveals the full message immediately and sets `hasPlayed: true`

---

## REQ-PE-004: Ken Burns Audio-Only Fallback

**Type:** Event-driven

When the user presses "Hear Their Voice" and `echoData.videoUrl` is null, the system shall instantiate `new Audio(audioUrl)`, play the cloned voice audio, and animate the photo with a Ken Burns effect (Framer Motion keyframes: `scale [1, 1.08, 1.04, 1.1, 1.06]`, `x [0, 4, -2, 3, 0]`, `y [0, -3, 2, -4, 0]`, 15-second loop).

**Rationale:** When Stork video generation failed, timed out, or was unavailable, the user still gets the core emotional experience: hearing the cloned voice over an animated photo. The Ken Burns effect gives the photo subtle life without requiring a video API.

**Acceptance criteria:**
- A new `Audio` object is created from the `audioUrl` data URL on each play action (not reused, to avoid stale state)
- `audio.onplay` triggers `isPlaying: true`, `hasPlayed: true`, and starts the word reveal timer
- `audio.onended` sets `isPlaying: false` and reveals all remaining words
- `audio.onerror` and `audio.play().catch()` both degrade to showing the full message immediately
- When `isPlaying` is false, the photo animation returns to static `scale: 1, x: 0, y: 0` with a 1-second ease transition
- A light-sweep gradient overlay (`linear-gradient` at 8% theme-color opacity) animates over the photo only during playback
- If no `audioUrl` exists at all, the system skips audio and reveals the full message text immediately

---

## REQ-PE-005: Word-by-Word Message Reveal

**Type:** State-driven

While media is playing (`isPlaying` is true), the system shall reveal the AI-generated message text one word at a time using a `setInterval` timer, where each word transitions from `opacity: 0.1` to `opacity: 1` with a 400ms CSS ease transition.

**Rationale:** Synchronized word reveal creates a reading-along-with-the-voice effect that makes the experience feel like the loved one is speaking directly. The timing is calibrated to roughly match TTS speaking rate.

**Acceptance criteria:**
- Words are split via `message.split(/\s+/)` and rendered as individual `<span>` elements
- The interval rate is `Math.max(200, 12000 / totalWords)` milliseconds per word — faster for longer messages, minimum 200ms floor to prevent blur
- The `visibleWords` counter increments from 0 to `words.length`, controlled by `setInterval`
- The timer starts on `onplaying` (video or audio) and auto-clears when count reaches `words.length`
- The `onended` event immediately sets `visibleWords` to `words.length` to catch any remaining unrevealed words
- The timer interval is cleaned up in a `useEffect` return to prevent memory leaks on unmount
- The message is wrapped in curly quotes (`&ldquo;`...`&rdquo;`) with an attribution line `— {name}` below

---

## REQ-PE-006: Post-Playback Action Buttons

**Type:** Event-driven

When playback ends (`hasPlayed` is true and `isPlaying` is false), the system shall display the following action buttons with a 300ms fade-in:

| Button | Behavior | Condition |
|---|---|---|
| **Play Again** | Resets playback: `currentTime = 0`, replays video or audio, restarts word reveal | Always shown |
| **Download Video** | Creates anchor with `href={videoUrl}`, `download="echo-{name}-video.mp4"` | Only when `videoUrl` is truthy |
| **Download Voice** | Fetches audio data URL → blob → `createObjectURL` → anchor download as `echo-{name}.mp3` | Always shown |
| **Download Message** | Constructs plain-text blob (`"Echoes from Beyond\n\nA message from {name}:\n\n\"{message}\"\n\nCreated with Echoes from Beyond"`) → anchor download as `echo-{name}-message.txt` | Always shown |
| **Create Another Echo** | Navigates to `/create` via `router.push` | Always shown, styled as subtle text link below buttons |

**Rationale:** Users want to save and share the echo in multiple formats. MP4 for social sharing, MP3 for voice keepsake, text for printing or framing. "Create Another" encourages re-engagement for different themes or loved ones.

**Acceptance criteria:**
- "Play Again" and "Download Video" use the theme accent color as background with a glow `box-shadow`
- "Download Voice" and "Download Message" use outlined/ghost styling with theme-colored border
- "Create Another Echo" renders below the button row as a small text link with `text-gray-600` hover to `text-purple-400`
- Audio download converts the data URL to a blob via `fetch(audioUrl).then(r => r.blob())` for a proper file download with filename
- All downloads use programmatic anchor element creation (not `window.open`) for consistent cross-browser behavior

---

## REQ-PE-007: Theme-Appropriate Atmospheric Scene

**Type:** Ubiquitous

The result page shall render a cinematic full-screen atmosphere with visual elements matched to the selected theme:

| Theme | Accent Color | Glow Color (12% opacity) | Particle Character | Scene Label |
|---|---|---|---|---|
| `wedding` | `#d4a574` (warm gold) | `rgba(212,165,116,0.12)` | ✦ | "A Wedding Blessing" |
| `proud` | `#c084fc` (purple) | `rgba(192,132,252,0.12)` | ⭐ | "A Proud Moment" |
| `birthday` | `#f59e0b` (amber) | `rgba(245,158,11,0.12)` | 🎈 | "A Birthday Wish" |
| `bedtime` | `#7c3aed` (deep violet) | `rgba(124,58,237,0.12)` | ✨ | "A Bedtime Story" |

**Atmospheric layers (bottom to top):**
1. **Background:** `#080510` base with radial gradient ellipse at 50% 40% using theme glow color, opacity pulsing from 0.4 (idle) to 1.0 (playing) over 2 seconds
2. **Canvas particle system:** Theme-colored dots (1–3.5px radius) float upward from bottom, with glow halos at 3× radius and 15% alpha. 15 particles idle, 40 during playback. Each particle fades in over 15% of its lifespan, holds, then fades out over the final 30%.
3. **Vignette overlay:** Radial gradient from transparent (center 50%) to `rgba(8,5,16,0.8)` (edges), z-index 20
4. **Pulsing glow ring:** Framer Motion `boxShadow` animation around the portrait frame, cycling between 30px and 50px blur at theme color, only active during playback
5. **Scene label:** `11px` uppercase tracking `0.2em` in theme accent color, positioned top-right

**Acceptance criteria:**
- The `SCENE` config object maps each `themeId` to `{ color, glow, particleChar, label }`
- The `ParticleCanvas` component accepts `color` and `playing` props, renders on a 2× DPI canvas
- Particle alpha scales by `playing ? 0.6 : 0.25` for intensity shift during playback
- The page root is `h-screen w-screen overflow-hidden` to prevent scroll and enforce full-screen immersion
- A privacy footer at the bottom reads "🔒 Nothing stored. This echo lives only in your browser."
