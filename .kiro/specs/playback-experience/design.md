# Playback Experience — Design

> Architecture for the cinematic result page: data flow, video/audio playback, word-reveal synchronization, theme rendering, canvas particle system, and download mechanics.

## Data Flow

```
sessionStorage                          React State                           Render
─────────────                          ───────────                           ──────
"echo-result" ──parse──▶ echoData: {    ──▶  Theme scene lookup (SCENE[themeId])
                           name,         ──▶  words = message.split(/\s+/)
                           message,      ──▶  Portrait: <video> or <img> branch
                           themeId,
                           photoUrl,
                           videoUrl      ──▶  null? → Ken Burns mode
                         }                    string? → Stork video mode

"echo-audio-url" ──────▶ audioUrl       ──▶  Audio fallback + download source
```

**On mount (`useEffect`):**
1. Read `echo-result` → if null, `router.push("/create")` and return
2. Parse JSON → `setEchoData(parsed)`
3. Read `echo-audio-url` → `setAudioUrl(dataUrl)`

**State machine:**

| State | `hasPlayed` | `isPlaying` | UI |
|---|---|---|---|
| Initial | `false` | `false` | Portrait + "Hear Their Voice" button (appears after 2.5s delay) |
| Playing | `true` | `true` | Audio visualizer bars + word-by-word reveal + particles intensify |
| Ended | `true` | `false` | Full message visible + action buttons (Play Again, Downloads, Create Another) |

## Video Playback Path (Stork MP4)

When `echoData.videoUrl` is truthy:

```tsx
<video
  ref={videoRef}
  src={echoData.videoUrl}
  className="w-full h-full object-cover"
  playsInline
  preload="auto"
/>
```

**Play sequence:**
1. User clicks "Hear Their Voice"
2. `videoRef.current.currentTime = 0`
3. Bind event handlers: `onplaying`, `onended`, `onerror`
4. Call `videoRef.current.play()`
5. If `play()` promise rejects → call `playAudioOnly()` as fallback

**Event wiring:**
- `onplaying` → `setIsPlaying(true)`, `setHasPlayed(true)`, `startWordReveal()`
- `onended` → `setIsPlaying(false)`, `setVisibleWords(words.length)`
- `onerror` → `setIsPlaying(false)`, `setHasPlayed(true)`, reveal all words immediately

The Stork MP4 contains its own audio track (the cloned voice is baked in during generation), so no separate `Audio` element is needed in video mode.

## Audio Fallback Path (Ken Burns)

When `echoData.videoUrl` is null:

```typescript
const audio = new Audio(audioUrl);  // new instance each play
audioRef.current = audio;
audio.onplay = () => { setIsPlaying(true); setHasPlayed(true); startWordReveal(); };
audio.onended = () => { setIsPlaying(false); setVisibleWords(words.length); };
audio.onerror = () => { /* reveal all words, set hasPlayed */ };
audio.play().catch(() => { /* reveal all words as final fallback */ });
```

**Ken Burns animation (Framer Motion):**
```typescript
// Active during isPlaying
animate={{
  scale: [1, 1.08, 1.04, 1.1, 1.06],
  x: [0, 4, -2, 3, 0],
  y: [0, -3, 2, -4, 0],
}}
transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}

// Static when not playing
animate={{ scale: 1, x: 0, y: 0 }}
transition={{ duration: 1 }}
```

The photo is wrapped in a `<motion.div>` inside the portrait container. A light-sweep gradient overlay animates during playback using theme color at 8% opacity.

## Word-by-Word Reveal

**Algorithm:**
```typescript
const startWordReveal = useCallback(() => {
  setVisibleWords(0);
  setShowMessage(true);
  const totalWords = words.length;
  const msPerWord = Math.max(200, 12000 / totalWords);
  let count = 0;
  wordTimerRef.current = setInterval(() => {
    count++;
    setVisibleWords(count);
    if (count >= totalWords) clearInterval(wordTimerRef.current);
  }, msPerWord);
}, [words.length]);
```

**Timing calibration:**
- 50-word message → `12000 / 50 = 240ms/word` → 12 seconds total reveal
- Matches Fish Audio TTS output at ~2 words/second for natural reading pace
- 200ms floor prevents blur on very short messages

**Rendering:**
```tsx
{words.map((word, i) => (
  <span style={{
    opacity: i < visibleWords ? 1 : 0.1,
    transition: "opacity 0.4s ease",
  }}>
    {word}{" "}
  </span>
))}
```

Words at `opacity: 0.1` are visible as ghost text, creating anticipation. The 400ms CSS transition creates a soft fade-in per word.

## Theme Scene System

Each theme maps to a `SCENE` config consumed by the page and the `ParticleCanvas` component:

```typescript
const SCENE: Record<string, { color: string; glow: string; particleChar: string; label: string }> = {
  wedding:     { color: "#d4a574", glow: "rgba(212,165,116,0.12)", particleChar: "✦", label: "A Wedding Blessing" },
  proud:       { color: "#c084fc", glow: "rgba(192,132,252,0.12)", particleChar: "⭐", label: "A Proud Moment" },
  birthday:    { color: "#f59e0b", glow: "rgba(245,158,11,0.12)", particleChar: "🎈", label: "A Birthday Wish" },
  bedtime:     { color: "#7c3aed", glow: "rgba(124,58,237,0.12)", particleChar: "✨", label: "A Bedtime Story" },
};
```

**Atmospheric layers rendered in order:**
1. Base `#080510` background (page root)
2. Radial gradient glow (50% 40% center, theme glow color, opacity 0.4→1.0 based on `isPlaying`)
3. `ParticleCanvas` (z-index 10)
4. Vignette (radial-gradient, transparent center 50% → `rgba(8,5,16,0.8)` edge, z-index 20)
5. Content layer (z-index 30): header, portrait, controls, message

## Canvas Particle System

`ParticleCanvas` is a standalone React component:

**Props:** `{ color: string; playing: boolean }`

**Setup:**
- Canvas sized at 2× device pixels for Retina: `canvas.width = offsetWidth * 2`, then `ctx.scale(2, 2)`
- Hex color parsed to RGB for `rgba()` string construction
- Particle count: `playing ? 40 : 15`

**Particle lifecycle:**
- Spawn at bottom (`y = h + random * 40`) with upward velocity (`vy = -(0.3 + random * 0.8)`)
- Slight horizontal drift (`vx = (random - 0.5) * 0.5`) with per-frame perturbation (`+= (random - 0.5) * 0.02`)
- Radius: `1 + random * 2.5` pixels
- Lifespan: `120 + random * 180` frames

**Alpha curve:**
- First 15%: fade in (`life / maxLife / 0.15`)
- 15%–70%: full alpha
- Last 30%: fade out (`(1 - t) / 0.3`)
- Scaled by `playing ? 0.6 : 0.25`

**Glow effect:** Each particle draws twice — once at actual size, once at 3× radius with 15% alpha for a soft halo.

**Reset:** When `life >= maxLife`, particle respawns at a random x, bottom y, with new velocity and lifespan.

**Cleanup:** `cancelAnimationFrame` in the `useEffect` return.

## Download Mechanics

| Format | Method | File Name |
|---|---|---|
| **Video (MP4)** | Create `<a href={videoUrl} download="echo-{name}-video.mp4">`, trigger `.click()`. Stork URL is direct-access, no auth needed. | `echo-{name}-video.mp4` |
| **Voice (MP3)** | `fetch(audioUrl)` → `.blob()` → `URL.createObjectURL(blob)` → anchor download. Data URL must be converted to blob for proper filename control. | `echo-{name}.mp3` |
| **Message (TXT)** | `new Blob([text], { type: "text/plain" })` → `URL.createObjectURL` → anchor download. Text includes header, attribution, and footer. | `echo-{name}-message.txt` |

All downloads use programmatic anchor creation (`document.createElement("a")`) rather than `window.open` for consistent cross-browser filename control. `URL.revokeObjectURL` is called after download for voice/message to free memory.

## Audio Visualizer

A 7-bar audio visualizer appears during playback (`isPlaying` is true):

```tsx
{Array.from({ length: 7 }).map((_, i) => (
  <motion.span
    className="w-1 rounded-full"
    style={{ backgroundColor: scene.color }}
    animate={{ height: [4, 18, 8, 22, 4] }}
    transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.08 }}
  />
))}
```

Bars are staggered by 80ms each for a wave effect. Accompanied by text `"{name} is speaking..."` in theme accent color.

## Component Structure

```
src/app/result/page.tsx (single "use client" file)
├── ParticleCanvas        — Canvas 2D particle system component
└── ResultPage            — Main page component
    ├── State: echoData, audioUrl, isPlaying, hasPlayed, showMessage, visibleWords
    ├── Refs: audioRef, videoRef, wordTimerRef
    ├── Callbacks: startWordReveal, handlePlay, playAudioOnly, handleDownloadAudio, handleDownloadText
    └── Render layers:
        ├── Background glow (motion.div with theme radial gradient)
        ├── ParticleCanvas
        ├── Vignette overlay
        ├── Top bar (logo + scene label)
        ├── Portrait container (video or Ken Burns photo)
        ├── Name text (Playfair Display font)
        ├── Audio visualizer (AnimatePresence)
        ├── Play button (pre-play state)
        ├── Message text (word-by-word spans)
        └── Action buttons (post-play state)
```

All rendering lives in a single file (~400 lines) rather than decomposed into sub-components, because the state interactions (play/pause, word reveal, theme coloring) are tightly coupled and benefit from co-location.
