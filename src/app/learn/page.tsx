"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const STEPS = [
  {
    num: "01",
    icon: "📷",
    title: "Share Their Photo",
    desc: "Upload a photo or take one from your camera. This becomes the face of their echo — the portrait that speaks.",
    color: "#c084fc",
    glow: "rgba(192, 132, 252, 0.15)",
  },
  {
    num: "02",
    icon: "🎤",
    title: "Share Their Voice",
    desc: "Upload a voice clip or record one — just 15 seconds is enough. We capture what made their voice theirs: the tone, the rhythm, the warmth.",
    color: "#f59e0b",
    glow: "rgba(245, 158, 11, 0.15)",
  },
  {
    num: "03",
    icon: "🧠",
    title: "AI Writes Their Words",
    desc: "Tell us who they were, what they meant to you, and what occasion this is for. AI crafts a heartfelt message — in their style, in your language.",
    color: "#10b981",
    glow: "rgba(16, 185, 129, 0.15)",
  },
  {
    num: "04",
    icon: "🎬",
    title: "Their Face Comes Alive",
    desc: "The photo becomes a talking portrait — lips moving, head tilting, eyes blinking — synced perfectly with their cloned voice. A real video you can keep forever.",
    color: "#ec4899",
    glow: "rgba(236, 72, 153, 0.15)",
  },
];

const FEATURES = [
  { icon: "🌍", label: "14 Languages", detail: "English, Hindi, Spanish, Arabic, Bengali, Tamil, and 8 more" },
  { icon: "💍", label: "4 Occasions", detail: "Wedding, Proud Moment, Birthday, Bedtime Story" },
  { icon: "🔒", label: "Files Never Stored", detail: "Files processed in real-time. Never saved to any server." },
  { icon: "✍️", label: "Your Story", detail: "You choose the theme, the memories, and the language. The AI follows your lead." },
];

export default function LearnPage() {
  return (
    <main className="min-h-screen bg-[#080510] relative overflow-hidden">
      {/* Atmospheric background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[600px]"
          style={{
            background: "radial-gradient(ellipse, rgba(192,132,252,0.06) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 left-0 w-[600px] h-[400px]"
          style={{
            background: "radial-gradient(ellipse, rgba(124,58,237,0.04) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <span className="candle-glow text-lg">🕯️</span>
            <span className="text-sm font-bold">
              <span className="text-purple-400">Echoes</span>{" "}
              <span className="text-gray-500">from Beyond</span>
            </span>
          </Link>
          <Link
            href="/create"
            className="px-5 py-2.5 bg-purple-600 hover:bg-purple-500 text-white text-sm font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/20"
          >
            Create Their Echo →
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="relative z-10 text-center px-6 pt-16 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <h1
            className="text-4xl sm:text-6xl font-bold tracking-tight mb-4 eerie-text"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            How the{" "}
            <span className="text-purple-400">Magic</span>{" "}
            Works
          </h1>
          <p className="text-gray-500 text-lg max-w-xl mx-auto" style={{ fontFamily: "Georgia, serif" }}>
            Four steps. Two uploads. One voice you thought you&apos;d never hear again.
          </p>
        </motion.div>
      </section>

      {/* Pipeline Steps */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="grid md:grid-cols-2 gap-6">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.num}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: i * 0.12 }}
              className="group relative rounded-2xl p-6 transition-all duration-300 hover:scale-[1.02]"
              style={{
                background: `linear-gradient(135deg, ${step.color}08 0%, #0e0a1880 50%, #08051080 100%)`,
                border: `1px solid ${step.color}20`,
              }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 50%, ${step.glow} 0%, transparent 70%)`,
                }}
              />

              <div className="relative z-10 flex gap-4">
                {/* Number + Icon */}
                <div className="flex-shrink-0">
                  <div
                    className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                    style={{
                      background: `${step.color}10`,
                      border: `1px solid ${step.color}25`,
                      boxShadow: `0 0 30px ${step.color}08`,
                    }}
                  >
                    {step.icon}
                  </div>
                  <div
                    className="text-[11px] font-bold text-center mt-2 uppercase tracking-widest"
                    style={{ color: step.color }}
                  >
                    Step {step.num}
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 pt-1">
                  <h3
                    className="text-lg font-bold text-gray-100 mb-2"
                    style={{ fontFamily: "Georgia, serif" }}
                  >
                    {step.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{step.desc}</p>
                </div>
              </div>

              {/* Connection line (between steps) */}
              {i < STEPS.length - 1 && i % 2 === 0 && (
                <div
                  className="hidden md:block absolute -right-3 top-1/2 -translate-y-1/2 text-gray-700 text-lg"
                >
                  →
                </div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Arrow down to result */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="text-center mt-10"
        >
          <div className="inline-flex flex-col items-center">
            <div className="text-gray-700 text-sm mb-2">Then...</div>
            <div className="w-px h-10 bg-gradient-to-b from-gray-700 to-purple-500/50" />
            <div
              className="mt-4 px-6 py-4 rounded-2xl text-center"
              style={{
                background: "linear-gradient(135deg, rgba(192,132,252,0.1) 0%, rgba(124,58,237,0.05) 100%)",
                border: "1px solid rgba(192,132,252,0.2)",
                boxShadow: "0 0 60px rgba(192,132,252,0.08)",
              }}
            >
              <div className="text-3xl mb-2">✨</div>
              <p
                className="text-purple-300 font-semibold text-lg"
                style={{ fontFamily: "Georgia, serif" }}
              >
                Press play. Close your eyes.
              </p>
              <p className="text-gray-600 text-sm mt-1">
                Their portrait. Their voice. Their words. One more time.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Features Grid */}
      <section className="relative z-10 max-w-5xl mx-auto px-6 pb-20">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {FEATURES.map((f, i) => (
            <motion.div
              key={f.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 + i * 0.08 }}
              className="rounded-xl p-4 text-center bg-[#0e0a18] border border-[#2a1f3d] hover:border-purple-500/30 transition-colors"
            >
              <div className="text-2xl mb-2">{f.icon}</div>
              <div className="text-sm font-bold text-gray-200 mb-1">{f.label}</div>
              <div className="text-[11px] text-gray-600 leading-snug">{f.detail}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 text-center px-6 pb-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
        >
          <p
            className="text-gray-500 text-sm mb-6 italic"
            style={{ fontFamily: "Georgia, serif" }}
          >
            The people we lose never truly leave. They just need a way to speak again.
          </p>
          <Link
            href="/create"
            className="inline-block px-8 py-4 bg-purple-600 hover:bg-purple-500 text-white font-semibold rounded-xl transition-all hover:shadow-lg hover:shadow-purple-500/25 text-sm pulse-orb"
          >
            🕯️ Create Their Echo
          </Link>
        </motion.div>
      </section>
    </main>
  );
}
