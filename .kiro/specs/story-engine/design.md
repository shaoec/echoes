# Story Engine — Design

> Technical design for the AI message generation pipeline.
> Covers prompt architecture, model selection, API contract, and content safety guardrails.

---

## 1. Prompt Architecture

### Template Variable System

Each `ThemePreset` contains a `promptTemplate` string with 5 interpolation variables:

```
{name}         → Name of the deceased (user input, required)
{relationship} → Relationship label: "father", "mother", etc. (falls back to "loved one")
{relation}     → How the deceased refers to the recipient: hardcoded to "loved one"
{language}     → Full language name from getLanguageName(): "Hindi", "Tamil", etc.
{memories}     → User-provided memories (falls back to "cherished family memories")
```

**Why `{relation}` is separate from `{relationship}`:**
`{relationship}` is what the deceased *was* ("a beloved father"). `{relation}` is how the deceased
*addresses* the recipient ("your loved one is getting married"). We hardcode `{relation}` to
"loved one" because inferring the inverse relationship (father→son? father→daughter?) requires
gender information we deliberately don't collect (REQ-SE-007).

### Interpolation Implementation

```typescript
// src/app/api/generate/route.ts
const prompt = theme.promptTemplate
  .replace(/{name}/g, name)
  .replace(/{relationship}/g, relationship || "loved one")
  .replace(/{relation}/g, "loved one")
  .replace(/{language}/g, languageName)
  .replace(/{memories}/g, memories || "cherished family memories");
```

Global regex replacement (`/g` flag) ensures multiple occurrences of the same variable are all replaced.

---

## 2. Five Theme Prompts — Emotional Design

Each prompt is engineered to produce a specific emotional response. The prompt is not just
"write a message" — it establishes the deceased's emotional state, the occasion context,
and the closing beat the message should land on.

### 💍 Wedding Blessing (`wedding`)
- **Accent:** Gold (`#d4a574`)
- **Emotional arc:** Joy → presence → blessing
- **Key prompt beats:** "the joy you feel watching them", "bless their new journey", "feel you are right there beside them"
- **Closing instruction:** End with the feeling of physical presence at the ceremony
- **Why this works:** The missing toast is one of the most commonly reported grief triggers at weddings

### 🌟 Proud Moment (`proud`)
- **Accent:** Purple (`#c084fc`)
- **Emotional arc:** Belief → vindication → bursting pride
- **Key prompt beats:** "you always believed in them", "your heart is bursting with pride", "make them feel your pride is real and present"
- **Closing instruction:** Pride must feel current, not past-tense
- **Why this works:** Achievers often report thinking "I wish they could see me now" — this addresses that exact ache

### 🎂 Birthday Wish (`birthday`)
- **Accent:** Amber (`#f59e0b`)
- **Emotional arc:** Warmth → nostalgia → forward-looking wish
- **Key prompt beats:** "remember the happy times", "smile through their tears", "wish for the year ahead"
- **Closing instruction:** End hopeful, not sad — a birthday wish, not a eulogy
- **Why this works:** The missing birthday call is a recurring grief milestone; this recreates that specific ritual

### 👻 Bedtime Story (`bedtime`)
- **Accent:** Indigo (`#7c3aed`)
- **Emotional arc:** Playful spookiness → cozy safety → watching over
- **Key prompt beats:** "Halloween ghost story", "spooky with whispers and shadows but cozy and warm underneath", "always watching over them from the other side"
- **Closing instruction:** End with a goodnight and a guardian presence
- **Why this works:** Designed for Kiroween — the Halloween ghost story framing makes "speaking from the dead" playful instead of unsettling. The bedtime story format is inherently safe and intimate.

---

## 3. Model Selection

**Primary:** `gemini-flash-lite-latest`

| Factor | Decision |
|---|---|
| Latency | ~1-2s response time — critical for perceived "magic" in the creation flow |
| Cost | Free tier: 30 RPM, 1500 RPD — sufficient for launch |
| Quality | Adequate for 50-80 word emotional messages; not reasoning-heavy |
| Availability | `-latest` alias auto-upgrades without code changes |

**Why not a larger model:** The messages are short (50-80 words), emotionally constrained by the prompt,
and don't require complex reasoning. Flash-lite produces comparable emotional quality at 5x the speed.
Users are watching a progress spinner ("Writing their message...") — every second of latency erodes the experience.

**Fallback strategy:** Currently none implemented. If `gemini-flash-lite-latest` returns a 404 or 503,
the API returns a 500 to the client. Future consideration: cycle through `gemini-2.5-flash` → `gemini-2.5-pro`.

---

## 4. API Contract

### `POST /api/generate`

**Request body:**
```typescript
{
  name: string;          // Required. Name of the deceased.
  relationship: Relationship; // "father" | "mother" | ... | "other"
  language: Language;    // "en" | "hi" | "es" | ... (14 codes)
  memories: string;      // Free-text. User's personal memories and context.
  themeId: ThemeId;      // "wedding" | "proud" | "birthday" | "bedtime"
}
```

**Response (200):**
```typescript
{
  text: string;          // The generated message
  themeId: ThemeId;      // Echoed back for client verification
  language: Language;    // Echoed back
  wordCount: number;     // Computed server-side: text.split(/\s+/).length
}
```

**Error responses:**
- `400` — Missing `name` or `themeId`, or invalid `themeId`
- `500` — Gemini API failure (network, rate limit, model unavailable)

**Validation:** The route validates `name` and `themeId` are present. It does NOT validate
`relationship`, `language`, or `memories` — these have safe defaults.

---

## 5. 500-Character Hard Limit (Fish Audio TTS)

Fish Audio's free-tier TTS API has a 500-character input limit. Messages exceeding this
will be truncated or rejected by the TTS step, breaking the echo.

**Current enforcement:**
- System prompt instructs Gemini: "MUST be under 500 characters for voice generation"
- `MAX_MESSAGE_WORDS = 50` keeps most messages in the 250-350 character range
- At `MAX_MESSAGE_WORDS = 80` (production target), messages may reach 400-480 characters

**Safety margin calculation:**
- Average English word: 5.1 characters + 1 space = ~6.1 chars/word
- 80 words × 6.1 = ~488 characters (tight but within limit)
- Non-Latin scripts (Chinese, Japanese, Korean) use fewer characters per word — safer
- Arabic, Hindi, Bengali: comparable character density to English

**Future safeguard (not yet implemented):** Auto-trim at last sentence boundary if `text.length > 500`.
Find the last `.` or `。` before position 500, truncate there. This preserves sentence completeness
while guaranteeing TTS compatibility.

---

## 6. Gender-Neutral Enforcement

The system prompt includes an explicit gender-neutral instruction. This is enforced at the prompt
level, not post-processed, because:

1. Post-processing pronoun replacement in 14 languages is intractable
2. Gemini natively handles gender-neutral writing when explicitly instructed
3. First-person voice (I/me/my) is inherently gender-neutral — the constraint mainly affects
   third-party references within the message

---

## 7. Cultural Sensitivity

The system prompt does NOT include explicit cultural sensitivity instructions because:

1. Over-constraining the prompt degrades output quality (prompt budget is limited for flash-lite)
2. Each theme's prompt naturally avoids religious specifics by focusing on emotions, not rituals
3. The user provides their own memories, which carry their own cultural context

**Implicit safeguards:**
- No religious references in prompt templates (no "God", "heaven", "paradise", "afterlife")
- No culture-specific assumptions about grief practices
- "The other side" (used in bedtime) is intentionally vague — spiritual but not doctrinal
- Relationship labels are culture-neutral (father/mother, not culture-specific honorifics)

---

## 8. File Map

```
src/config/themes.ts          — ThemePreset[] with promptTemplates, MAX_MESSAGE_WORDS
src/config/languages.ts        — LanguageConfig[], getLanguageName(), getLanguageNative()
src/config/__tests__/themes.test.ts — Theme config validation tests
src/app/api/generate/route.ts  — POST /api/generate, Gemini integration
src/types/echo.ts              — ThemeId, Relationship, Language, GeneratedMessage types
```
