import { NextRequest, NextResponse } from "next/server";
import { cloneVoice } from "@/lib/fish-audio";

/**
 * POST /api/voice/clone
 *
 * Receives a voice audio file, sends to Fish Audio for cloning.
 * Returns the voice model ID for use in speech generation.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const voiceFile = formData.get("voice") as File | null;
    const name = (formData.get("name") as string) || "Echo";

    if (!voiceFile) {
      return NextResponse.json(
        { error: "Voice file is required" },
        { status: 400 }
      );
    }

    // Convert File to Buffer
    const arrayBuffer = await voiceFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // Validate minimum size (roughly 10 seconds of audio)
    if (buffer.length < 10000) {
      return NextResponse.json(
        { error: "Voice sample too short. Please provide at least 10 seconds." },
        { status: 400 }
      );
    }

    try {
      const result = await cloneVoice(buffer, name);
      return NextResponse.json({
        voiceId: result.voiceId,
        status: result.status,
      });
    } catch (cloneError) {
      // Clone failed — return default voice so TTS still works
      console.warn("Voice cloning failed, using default voice:", cloneError);
      return NextResponse.json({
        voiceId: "default-voice",
        status: "default",
      });
    }
  } catch (error) {
    console.error("Voice clone API error:", error);
    return NextResponse.json(
      { error: "Voice cloning failed. Please try again." },
      { status: 500 }
    );
  }
}
