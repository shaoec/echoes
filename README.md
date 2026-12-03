# 🕯️ Echoes from Beyond — Hear Their Voice Again

> The people we lose never truly leave. They just need a way to speak again.

Upload a photo and a 15-second voice clip of someone you've lost. AI writes a heartfelt message, clones their voice to speak it, and their portrait comes alive — lips moving, eyes blinking, head tilting — delivering the message in a real video you can download and keep forever.

**Built for [Kiroween 2026](https://kiroween.devpost.com) — Frankenstein Category**

---

## 🎬 What It Does

A bride who lost her father hears his voice say "I'm so proud of you" on her wedding day. A grandchild hears grandpa tell a spooky bedtime ghost story. Someone hears the birthday call that stopped coming.

Echoes from Beyond takes a 15-second voice recording and a photo — from a voicemail, a home video, a phone call — and creates a talking portrait video where that person speaks a heartfelt message in their own cloned voice.

### 4 Themes

| Theme | Icon | Occasion |
|---|---|---|
| Wedding Blessing | 💍 | The one voice missing from the most important day |
| Proud Moment | 🌟 | They always believed in you — hear what they'd say |
| Birthday Wish | 🎂 | That familiar birthday call, one more time |
| Bedtime Story | 👻 | A spooky tale from beyond — the story they always told |

### 14 Languages

English · Hindi · Spanish · Arabic · Bengali · Tamil · Telugu · Urdu · French · German · Japanese · Korean · Chinese · Portuguese

---

## 🧪 The Frankenstein — 4 AI Technologies Stitched Together

| # | Technology | What It Does | Service |
|---|---|---|---|
| 1 | Creative AI Writing | Writes heartfelt messages as the deceased, in first person, in any language | Google Gemini |
| 2 | Voice Cloning | Captures tone, pitch, rhythm from 15 seconds of audio | Fish Audio |
| 3 | Text-to-Speech | Speaks the AI-written message in the cloned voice | Fish Audio |
| 4 | Talking-Head Video | Animates the photo — lip sync, head movement, eye blinks — synced to the voice | Stork.ai |

Four AI technologies from completely different domains — language models, audio signal processing, neural TTS, and computer vision — stitched into one seamless experience where a photograph speaks in a real person's voice.

---

## 🚀 How to Run

```bash
git clone https://github.com/shaoec/echoes.git
cd echoes
npm install
cp .env.example .env.local
# Fill in your API keys in .env.local
npm run dev
# Open http://localhost:3000
```

### Environment Variables

See `.env.example` for all required keys:
- **GOOGLE_GENERATIVE_AI_API_KEY** — [Get from Google AI Studio](https://aistudio.google.com/apikey)
- **FISH_AUDIO_API_KEY** — [Get from Fish Audio](https://fish.audio)
- **STORK_API_KEYS** — [Get from Stork.ai](https://stork.ai/developers) (comma-separated for auto-rotation)

---

## 🔒 Privacy

- Photos, voice clips, and text exist only in temporary memory during processing
- Files are never saved to any database or disk
- Stork.ai deletes uploaded files after 24 hours
- Consent is required before any processing begins
- All generated content is clearly AI-generated

---

## 🛠️ Built With

- **Framework:** Next.js 16, TypeScript, Tailwind CSS v4
- **AI Writing:** Google Gemini (flash-lite-latest)
- **Voice Cloning + TTS:** Fish Audio S2.1 Pro
- **Talking Video:** Stork.ai Talking Photo API
- **Animation:** Framer Motion
- **Testing:** Vitest + fast-check (property-based testing)
- **IDE:** Kiro IDE

---

## 📁 .kiro Directory

| Feature | Files | Description |
|---|---|---|
| Specs | 15 | EARS requirements, architecture design, task tracking for 5 modules |
| Steering | 3 | Product vision, tech stack decisions, coding standards |
| Custom Agents | 2 | Grief Counselor (tone guardrails), API Integrator (service patterns) |
| Hooks | 1 | Type-check on save, API schema validation, consent verification |
| MCP | 1 | Context7 for Next.js and Tailwind documentation |

---

## 📝 License

MIT — see [LICENSE](LICENSE)
