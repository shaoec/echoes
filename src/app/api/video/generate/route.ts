import { NextRequest, NextResponse } from "next/server";
import { getNextKey, markKeyExhausted } from "@/lib/api-keys";

const STORK_URL = "https://api.stork.ai/api/v1/talking-photo";
const STORK_UPLOAD_URL = "https://api.stork.ai/api/v1/uploads";

/**
 * Upload a file to Stork's temporary storage and get a public URL.
 */
async function uploadToStork(buffer: Buffer, contentType: string, apiKey: string): Promise<string> {
  const res = await fetch(STORK_UPLOAD_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": contentType,
    },
    body: new Uint8Array(buffer),
  });
  if (!res.ok) throw new Error(`Stork upload failed: ${res.status}`);
  const data = await res.json();
  return data.url;
}

/**
 * Try creating a talking video with one Stork key.
 * Returns the result or throws with the HTTP status.
 */
async function tryStorkWithKey(
  apiKey: string,
  photoBuffer: Buffer,
  photoType: string,
  audioBuffer: Buffer,
  audioType: string
): Promise<{ videoUrl: string; durationSeconds: number }> {
  // Upload both files
  const [imageUrl, audioUrl] = await Promise.all([
    uploadToStork(photoBuffer, photoType, apiKey),
    uploadToStork(audioBuffer, audioType, apiKey),
  ]);

  // Create job
  const storkRes = await fetch(STORK_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "Idempotency-Key": `echo-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    },
    body: JSON.stringify({
      image_url: imageUrl,
      audio_url: audioUrl,
      aspect_ratio: "9:16",
    }),
  });

  if (!storkRes.ok) {
    const status = storkRes.status;
    const errText = await storkRes.text();
    console.error(`Stork API error (${status}):`, errText);
    const err = new Error(`Stork ${status}`);
    (err as unknown as Record<string, number>).httpStatus = status;
    throw err;
  }

  const job = await storkRes.json();
  const statusUrl = job.status_url;

  // Poll for completion (max 90 seconds)
  const maxWait = 120_000;
  const pollInterval = 3_000;
  const start = Date.now();
  let result = job;

  while (result.status !== "succeeded" && result.status !== "failed" && Date.now() - start < maxWait) {
    await new Promise((r) => setTimeout(r, pollInterval));
    const pollRes = await fetch(statusUrl, {
      headers: { Authorization: `Bearer ${apiKey}` },
    });
    if (pollRes.ok) result = await pollRes.json();
  }

  if (result.status === "succeeded" && result.video_url) {
    return { videoUrl: result.video_url, durationSeconds: result.duration_seconds };
  }

  throw new Error(result.error || "Video generation failed or timed out");
}

/**
 * POST /api/video/generate
 *
 * Receives photo + audio as FormData, uploads to Stork, generates talking video.
 * Auto-rotates API keys if one runs out of credits (402).
 * Files never touch our disk — uploaded directly to Stork.
 */
export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData();
    const photoFile = formData.get("photo") as File | null;
    const audioFile = formData.get("audio") as File | null;

    if (!photoFile || !audioFile) {
      return NextResponse.json({ error: "Photo and audio files are required" }, { status: 400 });
    }

    const photoBuffer = Buffer.from(await photoFile.arrayBuffer());
    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    const photoType = photoFile.type || "image/jpeg";
    const audioType = audioFile.type || "audio/mpeg";

    // Try each key until one works
    let lastError = "No Stork API keys configured";
    let attempts = 0;
    const maxAttempts = 5; // Safety limit

    while (attempts < maxAttempts) {
      const apiKey = getNextKey("STORK_API_KEYS");
      if (!apiKey) {
        lastError = "All video generation keys exhausted. The experience will continue with voice only.";
        break;
      }

      attempts++;
      try {
        const result = await tryStorkWithKey(apiKey, photoBuffer, photoType, audioBuffer, audioType);
        return NextResponse.json({ ...result, status: "succeeded" });
      } catch (err) {
        const httpStatus = (err as unknown as Record<string, number>).httpStatus;
        if (httpStatus === 402) {
          // Out of credits — mark this key and try next
          console.warn(`Stork key exhausted (402), rotating to next key...`);
          const nextKey = markKeyExhausted("STORK_API_KEYS", apiKey);
          if (!nextKey) {
            lastError = "All video generation keys exhausted. The experience will continue with voice only.";
            break;
          }
          continue;
        }
        // Other error — don't rotate, just fail
        lastError = err instanceof Error ? err.message : "Video generation failed";
        break;
      }
    }

    return NextResponse.json({ error: lastError, status: "failed" }, { status: 502 });
  } catch (error) {
    console.error("Video generate API error:", error);
    return NextResponse.json(
      { error: "Video generation failed unexpectedly" },
      { status: 500 }
    );
  }
}
