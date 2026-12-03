# Playback Experience — Tasks

## Completed

- [x] Task 1: Create result page route at `src/app/result/page.tsx` with `"use client"` directive and full-screen layout (`h-screen w-screen overflow-hidden bg-[#080510]`) (REQ-PE-007)

- [x] Task 2: Implement sessionStorage retrieval in `useEffect`: parse `echo-result` JSON into `echoData` state, read `echo-audio-url` into `audioUrl` state (REQ-PE-001)

- [x] Task 3: Add redirect guard: when `sessionStorage.getItem("echo-result")` is null, call `router.push("/create")` before setting any state. Show centered purple spinner during the check (REQ-PE-002)

- [x] Task 4: Build `SCENE` config object mapping each `themeId` to `{ color, glow, particleChar, label }` with theme-specific hex colors: wedding=#d4a574, proud=#c084fc, birthday=#f59e0b, bedtime=#7c3aed (REQ-PE-007)

- [x] Task 5: Add atmospheric background layers: radial gradient glow at 50% 40% with theme color, opacity animating 0.4→1.0 based on `isPlaying` via Framer Motion `animate` (REQ-PE-007)

- [x] Task 6: Add vignette overlay div with `radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(8,5,16,0.8) 100%)` at z-index 20 (REQ-PE-007)

- [x] Task 7: Build portrait container with Framer Motion fade-in (`opacity: 0→1, scale: 0.85→1` over 2 seconds), pulsing glow ring (`boxShadow` animation between 30px and 50px blur at theme color during playback), and 2px border in theme color at 25% opacity (REQ-PE-007)

- [x] Task 8: Implement "Hear Their Voice" play button with 2.5-second entrance delay, theme accent background color, 40px glow `box-shadow`, and `hover:scale-105 active:scale-95` transitions (REQ-PE-003, REQ-PE-004)

- [x] Task 9: Implement `playAudioOnly()`: instantiate `new Audio(audioUrl)`, bind `onplay`/`onended`/`onerror` events, call `play()` with `.catch()` fallback that reveals full message (REQ-PE-004)

- [x] Task 10: Add 7-bar audio visualizer using Framer Motion, bars staggered by 80ms with height keyframes `[4, 18, 8, 22, 4]`, accompanied by "{name} is speaking..." text in theme color, wrapped in `AnimatePresence` for fade in/out (REQ-PE-007)

- [x] Task 11: Add `<video ref={videoRef} src={videoUrl} playsInline preload="auto">` in portrait container, conditionally rendered when `echoData.videoUrl` is truthy. Wire `onplaying` → `setIsPlaying(true)` + `startWordReveal()`, `onended` → `setIsPlaying(false)` + reveal all words, `onerror` → `playAudioOnly()` fallback (REQ-PE-003)

- [x] Task 12: Implement `startWordReveal` callback: `setInterval` at `Math.max(200, 12000 / totalWords)` ms, incrementing `visibleWords` counter from 0 to `words.length`. Each word `<span>` transitions `opacity: 0.1→1` with `400ms ease`. Timer cleanup in `useEffect` return (REQ-PE-005)

- [x] Task 13: Add post-playback action buttons: "Download Video" (anchor with `href={videoUrl}`, only when videoUrl exists), "Download Voice" (`fetch→blob→createObjectURL` as MP3), "Download Message" (Blob constructor with plain text), "Play Again" (re-triggers `handlePlay`), "Create Another Echo" (`router.push("/create")`) (REQ-PE-006)

- [x] Task 14: Build `ParticleCanvas` component: 2× DPI canvas, hex-to-RGB color parsing, 15 idle / 40 playing particles, bottom-to-top float with upward velocity and horizontal drift, alpha fade-in (15%) → hold → fade-out (30%), glow halo at 3× radius with 15% alpha, `requestAnimationFrame` loop with cleanup (REQ-PE-007)

- [x] Task 15: Implement Ken Burns fallback for audio-only mode: Framer Motion `<motion.div>` wrapping `<img>` with `scale: [1, 1.08, 1.04, 1.1, 1.06]`, `x: [0, 4, -2, 3, 0]`, `y: [0, -3, 2, -4, 0]` over 15 seconds repeating. Light-sweep gradient overlay at 8% theme color during playback. Static `scale: 1` with 1-second transition when paused (REQ-PE-004)

## Remaining

None — all playback experience tasks are complete.
