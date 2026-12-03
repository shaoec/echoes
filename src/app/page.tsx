"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";

const STORIES = [
  {
    id: "wedding",
    icon: "💍",
    label: "WEDDING BLESSING",
    tagline: "They celebrated without the one voice that mattered most.\nBut that voice was with them.",
    color: "#d4a574",
    bgGlow: "rgba(212, 165, 116, 0.08)",
  },
  {
    id: "proud",
    icon: "🌟",
    label: "PROUD MOMENT",
    tagline: "They became everything their parent dreamed.\nIf only they could hear it.",
    color: "#c084fc",
    bgGlow: "rgba(192, 132, 252, 0.08)",
  },
  {
    id: "birthday",
    icon: "🎂",
    label: "BIRTHDAY WISH",
    tagline: "Every year, that voice was the first call.\nThis year, it still is.",
    color: "#f59e0b",
    bgGlow: "rgba(245, 158, 11, 0.08)",
  },
  {
    id: "bedtime",
    icon: "👻",
    label: "BEDTIME STORY",
    tagline: "A spooky tale from beyond.\nThe story they always told.",
    color: "#7c3aed",
    bgGlow: "rgba(124, 58, 237, 0.08)",
  },
];

export default function Home() {
  const [activeIndex, setActiveIndex] = useState(0);

  // Auto-rotate every 4 seconds
  useEffect(() => {
    const timer = setInterval(() => {
      setActiveIndex((i) => (i + 1) % STORIES.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  const active = STORIES[activeIndex];

  return (
    <main className="h-screen w-screen overflow-hidden bg-[#080510] relative flex flex-col">
      {/* Background glow that changes with active theme */}
      <motion.div
        key={active.id}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 1 }}
        className="absolute inset-0 pointer-events-none"
        style={{
          background: `radial-gradient(ellipse at 50% 60%, ${active.bgGlow} 0%, transparent 60%)`,
        }}
      />

      {/* Top Bar */}
      <div className="relative z-10 flex items-center justify-between px-6 py-4">
        <div className="flex items-center gap-2">
          <span className="candle-glow text-xl">🕯️</span>
          <span className="text-sm font-bold">
            <span className="text-purple-400">Echoes</span>{" "}
            <span className="text-gray-500">from Beyond</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs text-gray-600">
          <Link href="/learn" className="hover:text-gray-400 transition-colors">How It Works</Link>
          <Link href="/privacy" className="hover:text-gray-400 transition-colors">Privacy</Link>
        </div>
      </div>

      {/* Main Content — centered vertically */}
      <div className="flex-1 relative z-10 flex flex-col items-center justify-center px-6">
        {/* Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-5xl font-bold tracking-tight mb-2 eerie-text" style={{ fontFamily: "Playfair Display, Georgia, serif" }}>
            <span className="text-purple-400">Echoes</span>{" "}
            <span className="text-gray-200">from Beyond</span>
          </h1>
          <p className="text-sm text-gray-500 italic" style={{ fontFamily: "Georgia, serif" }}>
            Upload their photo. Share their voice. Let them speak one more time.
          </p>
        </div>

        {/* Carousel */}
        <div className="w-full max-w-4xl mb-8">
          {/* Active Story — Animated */}
          <div className="relative h-40 sm:h-48 flex items-center justify-center">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, x: 80, scale: 0.95 }}
                animate={{ opacity: 1, x: 0, scale: 1 }}
                exit={{ opacity: 0, x: -80, scale: 0.95 }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Link
                  href={`/create?theme=${active.id}`}
                  className="group w-full max-w-2xl rounded-2xl p-6 sm:p-8 flex items-center gap-6 transition-all duration-300 hover:scale-[1.02] cursor-pointer"
                  style={{
                    background: `linear-gradient(135deg, ${active.color}10 0%, #160f2480 50%, #0a051080 100%)`,
                    border: `1px solid ${active.color}30`,
                    boxShadow: `0 0 60px ${active.color}08`,
                  }}
                >
                  <div
                    className="text-5xl sm:text-6xl flex-shrink-0"
                    style={{ filter: `drop-shadow(0 0 15px ${active.color}50)` }}
                  >
                    {active.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div
                      className="text-[11px] font-bold uppercase tracking-[0.2em] mb-2"
                      style={{ color: active.color }}
                    >
                      {active.label}
                    </div>
                    <p className="text-lg sm:text-xl text-gray-200 font-semibold leading-snug whitespace-pre-line" style={{ fontFamily: "Georgia, serif" }}>
                      {active.tagline}
                    </p>
                  </div>
                  <div className="flex-shrink-0 text-gray-700 group-hover:text-purple-400 transition-colors text-xl">
                    →
                  </div>
                </Link>
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Dots */}
          <div className="flex justify-center gap-3 mt-4">
            {STORIES.map((s, i) => (
              <button
                key={s.id}
                onClick={() => setActiveIndex(i)}
                className="flex items-center gap-2 transition-all"
              >
                <div
                  className="rounded-full transition-all duration-300"
                  style={{
                    width: i === activeIndex ? 32 : 8,
                    height: 8,
                    backgroundColor: i === activeIndex ? s.color : "#2a1f3d",
                  }}
                />
              </button>
            ))}
          </div>
        </div>

        {/* CTA */}
        <Link
          href="/create"
          className="px-8 py-3.5 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/25 text-sm pulse-orb"
        >
          🕯️ Create Their Echo
        </Link>

        {/* Languages — compact */}
        <p className="text-xs text-gray-500 mt-6">
          14 languages: English · हिन्दी · Español · العربية · বাংলা · தமிழ் · Français · Deutsch · 日本語 · 中文 and more
        </p>
      </div>

      {/* Bottom Bar */}
      <div className="relative z-10 px-6 py-3 flex items-center justify-between text-[11px] text-gray-700">
        <span>🔒 Files never stored. Consent required.</span>
        <span>Kiroween 2026 🎃 Frankenstein · 4 AI technologies</span>
      </div>
    </main>
  );
}
