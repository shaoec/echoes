"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { THEMES } from "@/config/themes";

/* ═══════════════ THEME SCENE CONFIGS ═══════════════ */
const SCENE: Record<string, { color: string; glow: string; particleChar: string; label: string }> = {
  wedding:  { color: "#d4a574", glow: "rgba(212,165,116,0.12)", particleChar: "✦", label: "Wedding Blessing" },
  proud:    { color: "#c084fc", glow: "rgba(192,132,252,0.12)", particleChar: "⭐", label: "Proud Moment" },
  birthday: { color: "#f59e0b", glow: "rgba(245,158,11,0.12)", particleChar: "🎈", label: "Birthday Wish" },
  bedtime:  { color: "#7c3aed", glow: "rgba(124,58,237,0.12)", particleChar: "✨", label: "Bedtime Story" },
};

/* ═══════════════ PARTICLE CANVAS ═══════════════ */
function ParticleCanvas({ color, playing }: { color: string; playing: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d")!;
    const W = canvas.width = canvas.offsetWidth * 2;
    const H = canvas.height = canvas.offsetHeight * 2;
    ctx.scale(2, 2);
    const w = W / 2;
    const h = H / 2;

    // Parse hex color to rgb
    const hex = color.replace("#", "");
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);

    type P = { x: number; y: number; vx: number; vy: number; size: number; alpha: number; life: number; maxLife: number };
    const particles: P[] = [];
    const count = playing ? 40 : 15;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * w,
        y: h + Math.random() * 40,
        vx: (Math.random() - 0.5) * 0.5,
        vy: -(0.3 + Math.random() * 0.8),
        size: 1 + Math.random() * 2.5,
        alpha: 0,
        life: 0,
        maxLife: 120 + Math.random() * 180,
      });
    }

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      for (const p of particles) {
        p.life++;
        p.x += p.vx;
        p.y += p.vy;
        p.vx += (Math.random() - 0.5) * 0.02;
        // Fade in then out
        const t = p.life / p.maxLife;
        p.alpha = t < 0.15 ? t / 0.15 : t > 0.7 ? (1 - t) / 0.3 : 1;
        p.alpha *= playing ? 0.6 : 0.25;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha})`;
        ctx.fill();

        // Glow
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size * 3, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${r},${g},${b},${p.alpha * 0.15})`;
        ctx.fill();

        // Reset when done
        if (p.life >= p.maxLife) {
          p.x = Math.random() * w;
          p.y = h + Math.random() * 20;
          p.vx = (Math.random() - 0.5) * 0.5;
          p.vy = -(0.3 + Math.random() * 0.8);
          p.life = 0;
          p.maxLife = 120 + Math.random() * 180;
        }
      }
      rafRef.current = requestAnimationFrame(draw);
    };
    draw();
    return () => cancelAnimationFrame(rafRef.current);
  }, [color, playing]);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full pointer-events-none z-10"
    />
  );
}

/* ═══════════════ MAIN RESULT PAGE ═══════════════ */
export default function ResultPage() {
  const router = useRouter();
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [echoData, setEchoData] = useState<{
    name: string;
    message: string;
    themeId: string;
    photoUrl: string;
    videoUrl?: string | null;
    videoFallback?: boolean;
  } | null>(null);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [hasPlayed, setHasPlayed] = useState(false);
  const [showMessage, setShowMessage] = useState(false);
  const [visibleWords, setVisibleWords] = useState(0);
  const wordTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    const stored = sessionStorage.getItem("echo-result");
    const audio = sessionStorage.getItem("echo-audio-url");
    if (!stored) { router.push("/create"); return; }
    setEchoData(JSON.parse(stored));
    setAudioUrl(audio);
  }, [router]);

  const scene = echoData ? (SCENE[echoData.themeId] || SCENE.wedding) : SCENE.wedding;
  const theme = echoData ? THEMES.find((t) => t.id === echoData.themeId) : null;
  const words = echoData?.message.split(/\s+/) || [];

  const startWordReveal = useCallback(() => {
    setVisibleWords(0);
    setShowMessage(true);
    const totalWords = words.length;
    if (totalWords === 0) return;
    // Reveal words over roughly the audio duration (estimate ~2 words/sec for TTS)
    const msPerWord = Math.max(200, 12000 / totalWords);
    let count = 0;
    wordTimerRef.current = setInterval(() => {
      count++;
      setVisibleWords(count);
      if (count >= totalWords && wordTimerRef.current) {
        clearInterval(wordTimerRef.current);
      }
    }, msPerWord);
  }, [words.length]);

  const handlePlay = () => {
    if (audioRef.current) audioRef.current.pause();
    if (wordTimerRef.current) clearInterval(wordTimerRef.current);

    // If we have a talking video — the video has its own audio baked in
    if (echoData?.videoUrl && videoRef.current) {
      const vid = videoRef.current;
      vid.currentTime = 0;

      // Wait for video to actually start playing before showing UI
      vid.onplaying = () => {
        setIsPlaying(true);
        setHasPlayed(true);
        startWordReveal();
      };
      vid.onended = () => {
        setIsPlaying(false);
        setVisibleWords(words.length);
      };
      vid.onerror = () => {
        setIsPlaying(false);
        setHasPlayed(true);
        setShowMessage(true);
        setVisibleWords(words.length);
      };
      vid.play().catch(() => {
        // Video failed — fall back to audio
        playAudioOnly();
      });
      return;
    }

    playAudioOnly();
  };

  const playAudioOnly = () => {
    if (!audioUrl) {
      setHasPlayed(true);
      setShowMessage(true);
      setVisibleWords(words.length);
      return;
    }

    const audio = new Audio(audioUrl);
    audioRef.current = audio;
    audio.onplay = () => {
      setIsPlaying(true);
      setHasPlayed(true);
      startWordReveal();
    };
    audio.onended = () => {
      setIsPlaying(false);
      setVisibleWords(words.length);
    };
    audio.onerror = () => {
      setIsPlaying(false);
      setHasPlayed(true);
      setShowMessage(true);
      setVisibleWords(words.length);
    };
    audio.play().catch(() => {
      setHasPlayed(true);
      setShowMessage(true);
      setVisibleWords(words.length);
    });
  };

  useEffect(() => {
    return () => { if (wordTimerRef.current) clearInterval(wordTimerRef.current); };
  }, []);

  const handleDownloadAudio = () => {
    if (!audioUrl) return;
    // Convert data URL back to blob for proper download with filename
    fetch(audioUrl)
      .then((r) => r.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `echo-${echoData?.name || "message"}.mp3`;
        a.click();
        URL.revokeObjectURL(url);
      });
  };

  const handleDownloadText = () => {
    if (!echoData) return;
    const text = `Echoes from Beyond\n\nA message from ${echoData.name}:\n\n"${echoData.message}"\n\nCreated with Echoes from Beyond`;
    const blob = new Blob([text], { type: "text/plain" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `echo-${echoData.name}-message.txt`;
    a.click();
  };

  if (!echoData) {
    return (
      <div className="h-screen bg-[#080510] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-purple-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#080510] relative flex flex-col">
      {/* Background radial glow — theme colored */}
      <motion.div
        className="absolute inset-0 pointer-events-none"
        animate={{ opacity: isPlaying ? 1 : 0.4 }}
        transition={{ duration: 2 }}
        style={{
          background: `radial-gradient(ellipse at 50% 40%, ${scene.glow} 0%, transparent 70%)`,
        }}
      />

      {/* Particles */}
      <ParticleCanvas color={scene.color} playing={isPlaying} />

      {/* Vignette */}
      <div
        className="absolute inset-0 pointer-events-none z-20"
        style={{
          background: "radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(8,5,16,0.8) 100%)",
        }}
      />

      {/* Top bar */}
      <div className="relative z-30 flex items-center justify-between px-6 py-3">
        <button onClick={() => router.push("/")} className="flex items-center gap-2 hover:opacity-80">
          <span className="candle-glow text-lg">🕯️</span>
          <span className="text-sm font-bold">
            <span className="text-purple-400">Echoes</span>{" "}
            <span className="text-gray-500">from Beyond</span>
          </span>
        </button>
        <div className="text-[11px] uppercase tracking-[0.2em]" style={{ color: scene.color }}>
          {scene.label}
        </div>
      </div>

      {/* Main content — centered */}
      <div className="flex-1 relative z-30 flex flex-col items-center justify-center px-6">
        {/* Portrait with Ken Burns */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 2, ease: "easeOut" }}
          className="relative mb-6"
        >
          {/* Pulsing glow ring */}
          <motion.div
            className="absolute -inset-3 rounded-2xl"
            animate={isPlaying ? {
              boxShadow: [
                `0 0 30px ${scene.color}20, 0 0 60px ${scene.color}10`,
                `0 0 50px ${scene.color}35, 0 0 100px ${scene.color}15`,
                `0 0 30px ${scene.color}20, 0 0 60px ${scene.color}10`,
              ],
            } : {}}
            transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
          />

          {/* Photo container with Ken Burns */}
          {/* Photo/Video container */}
          <div
            className="w-52 h-52 sm:w-60 sm:h-60 rounded-2xl overflow-hidden"
            style={{
              border: `2px solid ${scene.color}40`,
              boxShadow: `0 0 40px ${scene.color}15, inset 0 0 30px rgba(0,0,0,0.5)`,
            }}
          >
            {echoData.videoUrl ? (
              /* Talking head video from Stork */
              <video
                ref={videoRef}
                src={echoData.videoUrl}
                className="w-full h-full object-cover"
                playsInline
                preload="auto"
              />
            ) : (
              /* Fallback: animated photo with Ken Burns */
              <motion.div
                className="w-full h-full"
                animate={isPlaying ? {
                  scale: [1, 1.08, 1.04, 1.1, 1.06],
                  x: [0, 4, -2, 3, 0],
                  y: [0, -3, 2, -4, 0],
                } : { scale: 1, x: 0, y: 0 }}
                transition={isPlaying ? { duration: 15, repeat: Infinity, ease: "easeInOut" } : { duration: 1 }}
              >
                {echoData.photoUrl ? (
                  <img
                    src={echoData.photoUrl}
                    alt={echoData.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-[#160f24] flex items-center justify-center text-5xl">👤</div>
                )}
              </motion.div>
            )}

            {/* Light sweep overlay while playing (photo only) */}
            {isPlaying && !echoData.videoUrl && (
              <motion.div
                className="absolute inset-0"
                animate={{
                  background: [
                    `linear-gradient(135deg, transparent 0%, ${scene.color}08 50%, transparent 100%)`,
                    `linear-gradient(135deg, ${scene.color}08 0%, transparent 50%, ${scene.color}08 100%)`,
                    `linear-gradient(135deg, transparent 0%, ${scene.color}08 50%, transparent 100%)`,
                  ],
                }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </div>

          {/* Name below portrait */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            className="text-xl font-bold text-center mt-4 eerie-text"
            style={{ color: scene.color, fontFamily: "Playfair Display, Georgia, serif" }}
          >
            {echoData.name}
          </motion.p>
        </motion.div>

        {/* Audio visualizer while playing */}
        <AnimatePresence>
          {isPlaying && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="flex items-center justify-center gap-1 mb-4"
            >
              {Array.from({ length: 7 }).map((_, i) => (
                <motion.span
                  key={i}
                  className="w-1 rounded-full"
                  style={{ backgroundColor: scene.color }}
                  animate={{ height: [4, 18, 8, 22, 4] }}
                  transition={{ duration: 0.7, repeat: Infinity, delay: i * 0.08 }}
                />
              ))}
              <span className="ml-3 text-xs" style={{ color: scene.color }}>
                {echoData.name} is speaking...
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Subtle notice if video fell back to audio-only */}
        {echoData.videoFallback && !echoData.videoUrl && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1 }}
            className="text-xs text-gray-600 mb-3 italic"
          >
            Face animation unavailable — playing voice over portrait
          </motion.p>
        )}

        {/* Play button — before first play */}
        {!hasPlayed && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 2.5 }}
            className="text-center"
          >
            <button
              onClick={handlePlay}
              className="px-10 py-5 text-white rounded-2xl transition-all text-lg font-semibold hover:scale-105 active:scale-95 pulse-orb"
              style={{
                backgroundColor: scene.color,
                boxShadow: `0 0 40px ${scene.color}30`,
              }}
            >
              🕯️ Hear Their Voice
            </button>
            <p className="text-gray-600 text-xs mt-3">
              Press play to hear {echoData.name}&apos;s message
            </p>
          </motion.div>
        )}

        {/* Message text — reveals word by word while playing */}
        {showMessage && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-md w-full mb-4"
          >
            <div
              className="rounded-xl px-5 py-4 backdrop-blur-sm"
              style={{
                background: `linear-gradient(135deg, ${scene.color}08, rgba(14,10,24,0.6))`,
                border: `1px solid ${scene.color}20`,
              }}
            >
              <p
                className="text-sm leading-relaxed italic"
                style={{ fontFamily: "Georgia, serif", color: "rgba(255,255,255,0.75)" }}
              >
                &ldquo;{words.map((word, i) => (
                  <span
                    key={i}
                    style={{
                      opacity: i < visibleWords ? 1 : 0.1,
                      transition: "opacity 0.4s ease",
                    }}
                  >
                    {word}{" "}
                  </span>
                ))}&rdquo;
              </p>
              <p className="text-right text-xs mt-2" style={{ color: `${scene.color}60` }}>
                — {echoData.name}
              </p>
            </div>
          </motion.div>
        )}

        {/* Controls after playing */}
        {hasPlayed && !isPlaying && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="flex gap-3">
              <button
                onClick={handlePlay}
                className="px-5 py-2.5 text-white rounded-xl text-sm font-medium transition-all hover:scale-105"
                style={{ backgroundColor: scene.color, boxShadow: `0 0 20px ${scene.color}20` }}
              >
                ▶ Play Again
              </button>
              {echoData.videoUrl && (
                <button
                  onClick={() => {
                    fetch(echoData.videoUrl!)
                      .then((r) => r.blob())
                      .then((blob) => {
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `echo-${echoData.name}-video.mp4`;
                        a.click();
                        URL.revokeObjectURL(url);
                      });
                  }}
                  className="px-5 py-2.5 text-white rounded-xl text-sm font-medium transition-all hover:scale-105"
                  style={{ backgroundColor: scene.color, boxShadow: `0 0 20px ${scene.color}20` }}
                >
                  🎬 Download Video
                </button>
              )}
              <button
                onClick={handleDownloadAudio}
                className="px-5 py-2.5 bg-[#0e0a18] border text-gray-400 hover:text-white rounded-xl text-sm transition-colors"
                style={{ borderColor: `${scene.color}30` }}
              >
                🔊 Download Voice
              </button>
              <button
                onClick={handleDownloadText}
                className="px-5 py-2.5 bg-[#0e0a18] border text-gray-400 hover:text-white rounded-xl text-sm transition-colors"
                style={{ borderColor: `${scene.color}30` }}
              >
                📝 Download Message
              </button>
            </div>
            <button
              onClick={() => router.push("/create")}
              className="text-xs text-gray-600 hover:text-purple-400 transition-colors mt-2"
            >
              🕯️ Create Another Echo
            </button>
          </motion.div>
        )}
      </div>

      {/* Bottom subtle text */}
      <div className="relative z-30 text-center py-3 text-[11px] text-gray-700">
        🔒 Files never stored. This echo lives only in your browser.
      </div>
    </div>
  );
}
