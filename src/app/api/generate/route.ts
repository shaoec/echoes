import { NextRequest, NextResponse } from "next/server";
import { generateText } from "ai";
import { google } from "@ai-sdk/google";
import { getTheme } from "@/config/themes";
import { getLanguageName } from "@/config/languages";
import type { Relationship, Language, ThemeId } from "@/types/echo";

/**
 * POST /api/generate
 *
 * Uses Gemini to write a heartfelt message as the deceased person.
 * The message is written in the selected language using the theme's prompt template.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      name,
      relationship,
      language,
      memories,
      themeId,
    }: {
      name: string;
      relationship: Relationship;
      language: Language;
      memories: string;
      themeId: ThemeId;
    } = body;

    if (!name || !themeId) {
      return NextResponse.json(
        { error: "Name and theme are required" },
        { status: 400 }
      );
    }

    const theme = getTheme(themeId);
    if (!theme) {
      return NextResponse.json(
        { error: "Invalid theme" },
        { status: 400 }
      );
    }

    const languageName = getLanguageName(language || "en");

    // Build prompt from theme template
    const prompt = theme.promptTemplate
      .replace(/{name}/g, name)
      .replace(/{relationship}/g, relationship || "loved one")
      .replace(/{relation}/g, "loved one")
      .replace(/{language}/g, languageName)
      .replace(/{memories}/g, memories || "cherished family memories");

    const { text } = await generateText({
      model: google("gemini-flash-lite-latest"),
      system: `You are a compassionate AI that writes heartfelt messages as deceased loved ones. 
Your messages must be:
- Written in first person as the deceased person
- In the specified language
- Between 60-100 words (MUST be under 500 characters for voice generation)
- Warm, loving, and specific to the occasion
- Never generic or robotic
- Never mention AI, technology, or the fact that this is generated
Write ONLY the message text, nothing else.`,
      prompt,
    });

    const wordCount = text.split(/\s+/).length;

    return NextResponse.json({
      text,
      themeId,
      language,
      wordCount,
    });
  } catch (error) {
    console.error("Generate API error:", error);
    return NextResponse.json(
      { error: "Failed to generate message" },
      { status: 500 }
    );
  }
}
