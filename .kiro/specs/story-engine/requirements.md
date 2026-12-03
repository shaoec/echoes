# Story Engine — Requirements

> Specification for the AI message generation pipeline that powers Echoes from Beyond.
> Each echo begins here: Gemini receives a theme-specific prompt with user-provided context
> and returns a first-person message written as the deceased speaking to the living.

---

## REQ-SE-001: Theme-Specific Prompt Interpolation

**Type:** Event-driven

WHEN the user submits the create form with a valid name, relationship, language, memories, and themeId,
the system SHALL look up the corresponding `ThemePreset.promptTemplate` and interpolate the variables
`{name}`, `{relationship}`, `{relation}`, `{language}`, and `{memories}` with user-provided values
before sending the assembled prompt to the Gemini API.

**Rationale:** Each theme carries a distinct emotional contract with the user. A wedding blessing
must sound different from a last goodbye. Variable interpolation ensures the generated message
is personalized while the prompt structure enforces the theme's emotional architecture.

**Acceptance criteria:**
- All five template variables are replaced; no `{variable}` syntax appears in the final prompt
- Missing optional fields (`memories`) default to `"cherished family memories"`
- Missing `relationship` defaults to `"loved one"`

---

## REQ-SE-002: First-Person Deceased Voice

**Type:** Ubiquitous

The generated message SHALL be written in first person as the deceased person speaking directly
to the living recipient. The message SHALL NOT use third person, narrator framing, or any
perspective other than the deceased addressing their loved one.

**Rationale:** The entire product promise is "hear their voice one more time." Third-person
narration breaks the illusion. The user must feel that the words come from their lost loved one,
not from a system describing what that person might say.

**Acceptance criteria:**
- Message uses first-person pronouns (I, me, my, we, our)
- Message directly addresses the recipient (you, your)
- No framing like "Your father would say..." or "They want you to know..."

---

## REQ-SE-003: Word Count Constraint

**Type:** Ubiquitous

The generated message SHALL be between 50 and 80 words, governed by the `MAX_MESSAGE_WORDS`
constant defined in `src/config/themes.ts`.

**Rationale:** Word count is a downstream constraint, not an arbitrary limit:
- Fish Audio TTS has a 500-character hard limit on the free tier
- 50-80 words ≈ 250-450 characters ≈ 12-25 seconds of spoken audio
- Longer messages exceed the video generation credit budget (Stork charges per second)
- Shorter messages feel hollow for an emotional product

**Acceptance criteria:**
- System prompt instructs Gemini to produce exactly `MAX_MESSAGE_WORDS` words
- Current `MAX_MESSAGE_WORDS` value: `50` (development); increase to `80` before production
- Generated text verified against word count before returning to client

---

## REQ-SE-004: Multilingual Generation

**Type:** Ubiquitous

The system SHALL support message generation in all 14 configured languages:
English (en), Hindi (hi), Spanish (es), Arabic (ar), Bengali (bn), Tamil (ta),
Telugu (te), Urdu (ur), French (fr), German (de), Japanese (ja), Korean (ko),
Chinese (zh), and Portuguese (pt).

WHEN a language is selected, the system SHALL pass the full language name (e.g., `"Hindi"`,
not `"hi"`) to the prompt template via `{language}` and instruct Gemini to write the entire
message in that language.

**Rationale:** Grief is felt in one's mother tongue. A Hindi-speaking grandmother's blessing
in English would feel foreign and impersonal. The language list covers the top languages by
speaker population plus key diaspora communities likely to use a memorial app in English-speaking markets.

**Acceptance criteria:**
- Language lookup uses `getLanguageName()` from `src/config/languages.ts`
- Gemini receives the human-readable language name, not the ISO code
- Generated text is in the requested language (verified by spot-checking non-Latin scripts)

---

## REQ-SE-005: No AI Self-References

**Type:** Unwanted behavior

IF the generated message contains AI self-references, disclaimers, meta-commentary, or any
acknowledgment of being artificially generated, THEN the system SHALL treat this as a generation
failure. The system prompt SHALL explicitly prohibit phrases such as "as an AI," "I was generated,"
"this message was created by," or any breaking of the first-person deceased framing.

**Rationale:** A single "as an AI" in a message from someone's dead mother destroys the product.
This is the highest-priority content constraint. Gemini's safety training sometimes inserts
disclaimers; the system prompt must aggressively suppress this tendency.

**Acceptance criteria:**
- System prompt includes explicit prohibition: "Never mention AI, technology, or the fact that this is generated"
- Instruction "Write ONLY the message text, nothing else" prevents preamble/postamble
- No wrapper text like "Here's a message..." appears in the response

---

## REQ-SE-006: Theme-Specific Emotional Tone

**Type:** Ubiquitous

Each of the 4 themes SHALL produce messages with a distinct emotional tone matching its occasion:

| Theme | ID | Emotional Design Intent |
|---|---|---|
| 💍 Wedding Blessing | `wedding` | Joy, blessing, presence — "I'm right there beside you" |
| 🌟 Proud Moment | `proud` | Bursting pride, belief vindicated — "I always knew you could" |
| 🎂 Birthday Wish | `birthday` | Warm nostalgia, gentle humor — "smile through the tears" |
| 👻 Bedtime Story | `bedtime` | Spooky-cozy, Halloween ghost tale — whispers and shadows, but safe underneath |

**Rationale:** Theme differentiation is what makes the product more than a generic "AI writes as dead person" tool.
Each theme is a specific emotional need: the missing toast at a wedding is fundamentally different from
the unspoken apology of a sudden death. The prompt template encodes this emotional architecture.

**Acceptance criteria:**
- Each `ThemePreset` in `src/config/themes.ts` has a unique `promptTemplate`
- Prompt templates include theme-specific emotional instructions (not just "write a message")
- `bedtime` theme specifically requests a Halloween ghost story tone (spooky but cozy)

---

## REQ-SE-007: Gender-Neutral Language

**Type:** Ubiquitous

All generated content SHALL use gender-neutral language. The system prompt SHALL instruct Gemini
to use they/them/their pronouns when referring to third parties, and avoid gendered assumptions
about the deceased or the recipient.

**Rationale:** The app cannot infer gender from a name or relationship label. "Father" does not
necessarily mean male-identifying. Using gendered pronouns risks misgendering and causing pain
in an already emotionally vulnerable context. Gender-neutral defaults are the safe and inclusive choice.

**Acceptance criteria:**
- System prompt includes gender-neutral instruction
- No he/she/him/her pronouns in generated output (first-person I/me/my is fine; third-party references use they/them)
- Relationship labels (father, mother, etc.) are used as provided but do not trigger gendered pronoun assumptions

---

## Traceability Matrix

| Requirement | Implementation | Verified By |
|---|---|---|
| REQ-SE-001 | `src/app/api/generate/route.ts` — template interpolation | Manual: submit form, inspect prompt |
| REQ-SE-002 | System prompt in `/api/generate` | Manual: verify first-person output |
| REQ-SE-003 | `MAX_MESSAGE_WORDS` in `src/config/themes.ts` | `src/config/__tests__/themes.test.ts` |
| REQ-SE-004 | `src/config/languages.ts` — 14 `LanguageConfig` entries | Unit test: all 14 codes resolve |
| REQ-SE-005 | System prompt prohibition clause | Manual: test with known trigger inputs |
| REQ-SE-006 | `src/config/themes.ts` — 5 `ThemePreset` entries | Manual: generate one message per theme |
| REQ-SE-007 | System prompt gender-neutral clause | Manual: spot-check across themes |
