/** Theme/occasion preset for the echo */
export type ThemeId =
  | "wedding"
  | "proud"
  | "birthday"
  | "bedtime";

/** Relationship to the deceased */
export type Relationship =
  | "parent"
  | "grandparent"
  | "child"
  | "sibling"
  | "spouse"
  | "partner"
  | "friend";

/** Supported languages for voice + message */
export type Language =
  | "en"
  | "hi"
  | "es"
  | "ar"
  | "bn"
  | "ta"
  | "te"
  | "ur"
  | "fr"
  | "de"
  | "ja"
  | "ko"
  | "zh"
  | "pt";

/** Theme configuration */
export interface ThemePreset {
  id: ThemeId;
  icon: string;
  label: string;
  description: string;
  promptTemplate: string;
  musicTrack: string;
  accentColor: string;
}

/** User input for creating an echo */
export interface EchoInput {
  /** Name of the deceased */
  name: string;
  /** Relationship to the user */
  relationship: Relationship;
  /** Language for the message */
  language: Language;
  /** Personal memories and context */
  memories: string;
  /** Selected theme */
  themeId: ThemeId;
  /** Photo file (uploaded) */
  photoFile: File | null;
  /** Voice audio file (uploaded or recorded, trimmed) */
  voiceFile: Blob | null;
  /** Trim start time in seconds */
  voiceTrimStart: number;
  /** Trim end time in seconds */
  voiceTrimEnd: number;
}

/** Generated message from Gemini */
export interface GeneratedMessage {
  text: string;
  themeId: ThemeId;
  language: Language;
  wordCount: number;
}

/** Voice clone result */
export interface VoiceCloneResult {
  voiceId: string;
  status: "created" | "trained" | "failed";
}

/** Generated speech result */
export interface SpeechResult {
  audioUrl: string;
  durationSeconds: number;
}

/** Portrait animation result */
export interface AnimationResult {
  videoUrl: string | null;
  status: "processing" | "done" | "error" | "css-fallback";
  durationSeconds: number;
}

/** Complete echo */
export interface Echo {
  id: string;
  name: string;
  relationship: Relationship;
  themeId: ThemeId;
  language: Language;
  message: GeneratedMessage;
  speech: SpeechResult;
  animation: AnimationResult;
  photoUrl: string;
  createdAt: string;
}

/** Pre-generated showcase echo */
export interface ShowcaseEcho {
  id: string;
  name: string;
  relationship: string;
  theme: string;
  description: string;
  videoUrl: string;
  audioUrl: string;
  thumbnailUrl: string;
  language: Language;
}

/** Language display config */
export interface LanguageConfig {
  code: Language;
  label: string;
  nativeLabel: string;
}
