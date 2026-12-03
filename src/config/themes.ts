import type { ThemePreset } from "@/types/echo";

/**
 * Max words for the AI message.
 * 80 words produces ~20-25 sec audio, ≤30 sec video.
 */
export const MAX_MESSAGE_WORDS = 80;

export const THEMES: ThemePreset[] = [
  {
    id: "wedding",
    icon: "💍",
    label: "Wedding Blessing",
    description: "The one voice missing from the most important day",
    promptTemplate: `You are {name}, a beloved {relationship} who has passed away. 
Today your {relation} is getting married. Write a deeply heartfelt 80-word blessing 
in {language}. Speak directly to them in first person. Reference the joy you feel 
watching them, the love you have, and celebrate their new journey. 
Reference these memories if relevant: {memories}. 
End with words that make them feel you are right there beside them.`,
    musicTrack: "",
    accentColor: "#d4a574",
  },
  {
    id: "proud",
    icon: "🌟",
    label: "Proud Moment",
    description: "They always believed in you. Hear what they'd say now.",
    promptTemplate: `You are {name}, a beloved {relationship} who has passed away. 
Your {relation} has achieved something incredible — a promotion, a graduation, 
a milestone you always dreamed they would reach. Write a deeply proud 80-word message 
in {language}. Tell them you always believed in them. Tell them you can see them 
from where you are, and your heart is bursting with pride. 
Reference these memories if relevant: {memories}. 
Make them feel your pride is real and present.`,
    musicTrack: "",
    accentColor: "#c084fc",
  },
  {
    id: "birthday",
    icon: "🎂",
    label: "Birthday Wish",
    description: "That familiar birthday call you miss. Hear it one more time.",
    promptTemplate: `You are {name}, a beloved {relationship} who has passed away. 
Today is your {relation}'s birthday. Write a warm, loving 80-word birthday message 
in {language}. Remember the happy times. Tell them how much they mean to you. 
Reference these memories if relevant: {memories}. 
Make them smile through their tears. End with a wish for the year ahead.`,
    musicTrack: "",
    accentColor: "#f59e0b",
  },
  {
    id: "bedtime",
    icon: "👻",
    label: "Bedtime Story",
    description: "A spooky tale from beyond. The story they always told.",
    promptTemplate: `You are {name}, a beloved {relationship} who has passed away.
Your {relation} remembers how you used to tell them bedtime stories when they were little.
Write a short, magical 80-word bedtime story in {language} in your voice — the kind you 
would have told them as a child. Make it a spooky ghost story — with whispers 
and shadows, but cozy and warm underneath. End with a goodnight and a reminder that 
you are always watching over them from the other side.
Reference these memories if relevant: {memories}.`,
    musicTrack: "",
    accentColor: "#7c3aed",
  },
];

/** Themes that are coming soon (shown as locked/preview) */
export const COMING_SOON_THEMES = [
  { icon: "🎓", label: "Graduation" },
  { icon: "🕯️", label: "Memorial" },
  { icon: "🤲", label: "Comfort" },
  { icon: "✉️", label: "Legacy Letter" },
];

/** Get a theme by ID */
export function getTheme(id: string): ThemePreset | undefined {
  return THEMES.find((t) => t.id === id);
}
