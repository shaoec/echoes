import { NextRequest, NextResponse } from "next/server";
import { generateSpeech } from "@/lib/fish-audio";

/**
 * POST /api/voice/speak
 *
 * Takes a text message and a voice_id, generates speech using Fish Audio.
 * Returns the audio as an MP3 blob.
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { text, voiceId } = body;

    if (!text || !voiceId) {
      return NextResponse.json(
        { error: "Text and voiceId are required" },
        { status: 400 }
      );
    }

    // Validate text length (Fish Audio free tier: 500 chars max)
    // Auto-trim if slightly over, reject if way over
    let messageText = text;
    if (messageText.length > 500) {
      // Trim to last complete sentence under 500 chars
      const trimmed = messageText.substring(0, 500);
      const lastPeriod = trimmed.lastIndexOf(".");
      const lastQuestion = trimmed.lastIndexOf("?");
      const lastExclaim = trimmed.lastIndexOf("!");
      const cutPoint = Math.max(lastPeriod, lastQuestion, lastExclaim);
      messageText = cutPoint > 200 ? trimmed.substring(0, cutPoint + 1) : trimmed;
    }

    const audioBuffer = await generateSpeech(messageText, voiceId);

    // Return audio as response
    return new Response(new Uint8Array(audioBuffer), {
      headers: {
        "Content-Type": "audio/mpeg",
        "Content-Length": audioBuffer.length.toString(),
      },
    });
  } catch (error) {
    console.error("Voice speak API error:", error);
    return NextResponse.json(
      { error: "Speech generation failed. Voice credits may be exhausted." },
      { status: 500 }
    );
  }
}
