---
inclusion: always
---
# Echoes from Beyond — Product Vision

## What This Is

A grief technology application that lets someone hear a deceased loved one's voice speak new words they never got to say. The user uploads a photo and a 15-second voice clip. AI writes a heartfelt message in the voice of the deceased, clones their vocal identity, and generates a talking-head video where the photo's face moves and speaks the message. The result is a downloadable MP4.

This is not a novelty. It is a tool for grief processing, closure, and celebration. Every design decision must respect that someone on the other side of the screen is mourning.

## Who It's For

- A daughter who wants to hear her late father give a wedding blessing
- A parent who wants their child to hear grandma's voice on their birthday
- Someone who never got to say goodbye and needs to hear "I forgive you"
- A family preserving a voice before memory fades

The common thread: people carrying unfinished emotional weight who want one more moment with someone they lost.

## The 5 Themes

Each theme shapes the Gemini prompt and sets the emotional register. The pipeline is identical — only the words change.

### 1. Wedding Blessing
The deceased speaks as if present at the wedding. Pride, joy, gentle humor, continuity of family. Prompt steers toward specific relationship language ("watching you grow up," "I always knew you'd find someone").

### 2. Proud Moment
Graduation, promotion, milestone. The deceased acknowledges the achievement and connects it to shared memories. Avoids generic platitudes — the message must feel like this specific person noticed this specific thing.

### 3. Birthday Wish
Warm, personal, age-appropriate. Can reference inside jokes or family traditions. Lighter tone than other themes but still grounded in love. No "happy birthday from heaven" clichés.

### 4. Bedtime Story
A spooky-but-warm ghost tale for Kiroween. The deceased narrates a short, whimsical story about a friendly ghost who watches over the listener. Playful and theatrical — this is the one theme where the voice gets to have fun. Think campfire story, not horror movie.

## Cultural Sensitivity Rules

This app serves 14 languages and crosses every cultural boundary around death, grief, and remembrance. The following are non-negotiable:

1. **Gender-neutral by default.** Messages never assume the gender of the recipient, the deceased, or their relationship unless the user explicitly provides it. Use "your person," "they," or the name provided.
2. **No religious symbols or language.** No crosses, crescents, stars, angels, heaven, afterlife, or deity references in UI or generated text. Grief is universal; religious framing is not. If a user's voice clip contains religious context, the AI respects that — but we never introduce it.
3. **No cultural assumptions about grief expression.** Some cultures grieve loudly, some quietly. The app never tells people how to feel. No "it's okay to cry" or "stay strong."
4. **Name handling.** Display names exactly as entered. Never transliterate, shorten, or "correct" names. A name is the most personal data we touch.
5. **Language authenticity.** Messages in non-English languages must read as if written by a native speaker in that language, not translated from English. Gemini prompts include language-specific emotional registers.

## Ethical Guardrails

Voice cloning of deceased people is powerful and dangerous. We build with these constraints:

1. **3-step consent flow.** Before any processing: (a) acknowledge the voice belongs to someone deceased, (b) confirm they have the right to use this voice, (c) accept that the output is AI-generated, not the real person.
2. **No persistence.** Voice models, photos, and generated content are never stored server-side. Processing is ephemeral. When the session ends, everything is gone.
3. **No impersonation framing.** The UI never says "talk to" or "bring back." It says "hear a message from" or "create a memory." The deceased is not being resurrected — a message is being crafted in their spirit.
4. **User editorial control.** The user reads and can edit every word before the voice speaks it. The AI proposes; the human decides.
5. **Emotional off-ramp.** Every screen includes a way to pause or exit. The consent screen links to grief support resources (988 Suicide & Crisis Lifeline, GriefShare).

## Design Principles

1. **Museum-like.** The app should feel like a quiet room in a museum — contemplative, unhurried, respectful. No gamification, no streaks, no social sharing prompts.
2. **One focus per screen.** Each step gets its own full page. Upload photo. Record voice. Choose theme. Review message. Watch video. Never combine steps. The user needs breathing room.
3. **Warm serif typography.** Georgia for body text. Serif fonts carry weight and timelessness that sans-serif cannot. Headers can use a display serif. Body text at 18px minimum for readability through tears.
4. **Dark palette with warmth.** Deep purple (#1a0a2e) and amber (#d4a574) over black backgrounds. Candlelight, not flashlight. Subtle grain texture to avoid clinical flatness.
5. **Motion with purpose.** Framer-motion for page transitions (slow fades, 600ms+) and micro-interactions. No bouncing, no confetti, no celebration animations. Motion should feel like breathing.
6. **Audio-first feedback.** Soft chimes for state transitions. Silence during processing — the user is waiting for something emotional, not watching a loading spinner race.
