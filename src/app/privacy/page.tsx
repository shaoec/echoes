"use client";

import Link from "next/link";
import { motion } from "framer-motion";

const PROMISES = [
  {
    icon: "🗑️",
    title: "Nothing Stored",
    desc: "Photos, voice clips, and text exist only in temporary memory during processing. Once your echo is delivered to your browser, all server-side data is discarded. No database. No backups. Gone.",
    color: "#10b981",
  },
  {
    icon: "🔒",
    title: "Consent First",
    desc: "You confirm you have the right to use the voice and image before anything is processed. No confirmation, no processing.",
    color: "#c084fc",
  },
  {
    icon: "✍️",
    title: "You Own Everything",
    desc: "Downloaded files belong to you. We keep no copy. We don't use your data for training. We don't share it beyond the services needed to create your echo.",
    color: "#f59e0b",
  },
  {
    icon: "🚪",
    title: "Walk Away Anytime",
    desc: "Close the tab to end all processing instantly. No account needed. No sign-up. No tracking cookies. Nothing follows you.",
    color: "#ec4899",
  },
];

const SERVICES = [
  {
    name: "Fish Audio",
    role: "Voice cloning and speech generation",
    url: "https://fish.audio/privacy",
  },
  {
    name: "Google Gemini",
    role: "Message text generation",
    url: "https://ai.google.dev/terms",
  },
  {
    name: "Stork AI",
    role: "Talking portrait video generation",
    url: "https://www.stork.ai",
  },
];

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#080510] relative overflow-hidden">
      {/* Atmospheric background */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div
          className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px]"
          style={{
            background: "radial-gradient(ellipse, rgba(16,185,129,0.06) 0%, transparent 70%)",
          }}
        />
        <div
          className="absolute bottom-0 right-0 w-[500px] h-[400px]"
          style={{
            background: "radial-gradient(ellipse, rgba(192,132,252,0.04) 0%, transparent 70%)",
          }}
        />
      </div>

      {/* Header */}
      <header className="relative z-10 px-6 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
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
          <div className="text-5xl mb-4">🔒</div>
          <h1
            className="text-4xl sm:text-5xl font-bold tracking-tight mb-4 eerie-text"
            style={{ fontFamily: "Playfair Display, Georgia, serif" }}
          >
            Your Privacy Comes{" "}
            <span className="text-green-400">First</span>
          </h1>
          <p className="text-gray-500 text-lg max-w-lg mx-auto" style={{ fontFamily: "Georgia, serif" }}>
            We handle grief with care. That means handling your data the same way.
          </p>
        </motion.div>
      </section>

      {/* Promises */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <div className="grid sm:grid-cols-2 gap-5">
          {PROMISES.map((p, i) => (
            <motion.div
              key={p.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: i * 0.1 }}
              className="group rounded-2xl p-5 transition-all duration-300 hover:scale-[1.02] relative overflow-hidden"
              style={{
                background: `linear-gradient(135deg, ${p.color}08 0%, #0e0a1880 50%, #08051080 100%)`,
                border: `1px solid ${p.color}20`,
              }}
            >
              {/* Hover glow */}
              <div
                className="absolute inset-0 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${p.color}12 0%, transparent 70%)`,
                }}
              />
              <div className="relative flex items-start gap-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-xl flex-shrink-0"
                  style={{
                    background: `${p.color}12`,
                    border: `1px solid ${p.color}25`,
                    boxShadow: `0 0 20px ${p.color}08`,
                  }}
                >
                  {p.icon}
                </div>
                <div>
                  <h3 className="font-bold text-gray-100 mb-1.5" style={{ fontFamily: "Georgia, serif" }}>
                    {p.title}
                  </h3>
                  <p className="text-sm text-gray-500 leading-relaxed">{p.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* What we process */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-16">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <h2
            className="text-xl font-bold text-gray-200 mb-5 text-center"
            style={{ fontFamily: "Georgia, serif" }}
          >
            What happens when you create an echo
          </h2>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: "📷", label: "Photo", detail: "Uploaded to Stork for face animation. Deleted after 24h." },
              { icon: "🎤", label: "Voice", detail: "Sent to Fish Audio for cloning. Discarded after processing." },
              { icon: "🧠", label: "Text", detail: "Sent to Gemini to write the message. Not stored." },
              { icon: "🎬", label: "Video", detail: "Generated by Stork. Download link expires in 30 days." },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl p-4 text-center bg-[#0e0a18] border border-[#2a1f3d]"
              >
                <div className="text-2xl mb-2">{s.icon}</div>
                <div className="text-sm font-bold text-gray-200">{s.label}</div>
                <div className="text-[11px] text-gray-600 mt-1">{s.detail}</div>
              </div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Third-party services */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pb-20">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          <h2
            className="text-xl font-bold text-gray-200 mb-5 text-center"
            style={{ fontFamily: "Georgia, serif" }}
          >
            Third-party services
          </h2>
          <div className="flex justify-center gap-4">
            {SERVICES.map((s) => (
              <a
                key={s.name}
                href={s.url}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-xl p-4 bg-[#0e0a18] border border-[#2a1f3d] hover:border-purple-500/30 transition-colors text-center w-56"
              >
                <div className="text-sm font-bold text-purple-400">{s.name}</div>
                <div className="text-[11px] text-gray-600 mt-1">{s.role}</div>
                <div className="text-[11px] text-gray-700 mt-2 underline">Privacy policy →</div>
              </a>
            ))}
          </div>
        </motion.div>
      </section>
    </main>
  );
}
