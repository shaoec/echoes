import type { LanguageConfig, Language } from "@/types/echo";

export const LANGUAGES: LanguageConfig[] = [
  { code: "en", label: "English", nativeLabel: "English" },
  { code: "hi", label: "Hindi", nativeLabel: "हिन्दी" },
  { code: "es", label: "Spanish", nativeLabel: "Español" },
  { code: "ar", label: "Arabic", nativeLabel: "العربية" },
  { code: "bn", label: "Bengali", nativeLabel: "বাংলা" },
  { code: "ta", label: "Tamil", nativeLabel: "தமிழ்" },
  { code: "te", label: "Telugu", nativeLabel: "తెలుగు" },
  { code: "ur", label: "Urdu", nativeLabel: "اردو" },
  { code: "fr", label: "French", nativeLabel: "Français" },
  { code: "de", label: "German", nativeLabel: "Deutsch" },
  { code: "ja", label: "Japanese", nativeLabel: "日本語" },
  { code: "ko", label: "Korean", nativeLabel: "한국어" },
  { code: "zh", label: "Chinese", nativeLabel: "中文" },
  { code: "pt", label: "Portuguese", nativeLabel: "Português" },
];

/** Get language display name */
export function getLanguageName(code: Language): string {
  const lang = LANGUAGES.find((l) => l.code === code);
  return lang ? lang.label : code;
}

/** Get language native name */
export function getLanguageNative(code: Language): string {
  const lang = LANGUAGES.find((l) => l.code === code);
  return lang ? lang.nativeLabel : code;
}
