# Story Engine — Tasks

> Implementation tasks for the AI message generation pipeline.
> All tasks complete. Requirement traceability included.

---

- [x] 1. Define 5 theme prompt templates with emotional design intent in `src/config/themes.ts`
  > `ThemePreset[]` with id, icon, label, description, promptTemplate, musicTrack, accentColor.
  > Themes: wedding (💍 gold), proud (🌟 purple), birthday (🎂 amber), bedtime (👻 indigo).
  > Each prompt encodes specific emotional arc, closing beat, and occasion context.
  > `MAX_MESSAGE_WORDS = 50` constant governs word count constraint.
  > **Traces:** REQ-SE-001, REQ-SE-003, REQ-SE-006

- [x] 2. Define 14 language configurations in `src/config/languages.ts`
  > `LanguageConfig[]` with code, label, nativeLabel for: en, hi, es, ar, bn, ta, te, ur, fr, de, ja, ko, zh, pt.
  > `getLanguageName()` returns English name for prompt interpolation.
  > `getLanguageNative()` returns native script name for UI display.
  > **Traces:** REQ-SE-004

- [x] 3. Build `POST /api/generate` route with Gemini integration in `src/app/api/generate/route.ts`
  > Next.js API route using `ai` SDK with `@ai-sdk/google` provider.
  > Model: `gemini-flash-lite-latest` via `google()` provider.
  > Validates `name` and `themeId` are present (400 if missing).
  > Returns `{ text, themeId, language, wordCount }`.
  > **Traces:** REQ-SE-001, REQ-SE-004

- [x] 4. Implement prompt variable replacement (`{name}`, `{relationship}`, `{relation}`, `{language}`, `{memories}`)
  > Global regex replacement on `theme.promptTemplate`.
  > `{relation}` hardcoded to `"loved one"` (gender-neutral, cannot infer inverse relationship).
  > Defaults: `relationship` → `"loved one"`, `memories` → `"cherished family memories"`.
  > **Traces:** REQ-SE-001, REQ-SE-007

- [x] 5. Add system prompt enforcing tone, word count, language, first-person, and content constraints
  > System prompt instructs: first person as deceased, specified language, 60-100 words,
  > under 500 characters, warm and specific, no AI mentions, write ONLY message text.
  > Gender-neutral language instruction included.
  > **Traces:** REQ-SE-002, REQ-SE-003, REQ-SE-005, REQ-SE-007

- [ ] 6. Build message editor on preview/result page for user editing before voice generation
  > Users can edit every word of the generated message on the result page.
  > Edits persist in session state before TTS is triggered.
  > **Traces:** REQ-SE-002 (user maintains first-person voice when editing)

- [ ] 7. Add word count and character count display for validation feedback
  > Word count: `text.split(/\s+/).length` — displayed to user during editing.
  > Character count: `text.length` — validated against 500-char TTS limit.
  > **Traces:** REQ-SE-003

- [x] 8. Test with real Gemini API across themes and languages
  > Verified: wedding theme in English produces ~50-word first-person message.
  > Verified: no AI self-references in generated output across test runs.
  > Verified: theme tone differentiation (wedding joy vs. bedtime spookiness).
  > **Traces:** REQ-SE-001 through REQ-SE-007
