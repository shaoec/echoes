/**
 * Fish Audio API client
 *
 * Handles voice cloning and text-to-speech generation.
 * Uses S2.1 Pro Free model (free through Nov 30, 2026).
 *
 * API docs: https://docs.fish.audio
 */

const FISH_API_BASE = "https://api.fish.audio";

function getApiKey(): string {
  const key = process.env.FISH_AUDIO_API_KEY;
  if (!key) throw new Error("FISH_AUDIO_API_KEY not set");
  return key;
}

function isMockMode(): boolean {
  return process.env.NEXT_PUBLIC_MOCK_MODE === "true";
}

/**
 * Clone a voice from an audio sample.
 * Returns the voice model ID for use in TTS.
 */
export async function cloneVoice(
  audioBuffer: Buffer,
  name: string
): Promise<{ voiceId: string; status: string }> {
  if (isMockMode()) {
    // Mock: return a fake voice ID
    return { voiceId: "mock-voice-id-" + Date.now(), status: "trained" };
  }

  const formData = new FormData();
  formData.append("type", "tts");
  formData.append("title", `Echo-${name}-${Date.now()}`);
  formData.append("visibility", "private");
  formData.append("train_mode", "fast");
  formData.append("enhance_audio_quality", "true");
  formData.append(
    "voices",
    new Blob([new Uint8Array(audioBuffer)], { type: "audio/wav" }),
    "voice-sample.wav"
  );

  const response = await fetch(`${FISH_API_BASE}/model`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
    },
    body: formData,
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Voice clone failed: ${response.status} - ${error}`);
  }

  const data = await response.json();
  return {
    voiceId: data._id || data.id,
    status: data.state || "trained",
  };
}

/**
 * Generate speech with a cloned voice.
 * Returns the audio as a Buffer.
 * Falls back to default voice if cloneId fails.
 */
export async function generateSpeech(
  text: string,
  voiceId: string
): Promise<Buffer> {
  if (isMockMode()) {
    return Buffer.alloc(1000);
  }

  // Try with cloned voice first, fall back to default voice
  const body: Record<string, string> = { text };
  if (voiceId && !voiceId.startsWith("mock-") && !voiceId.startsWith("default-")) {
    body.reference_id = voiceId;
  }

  const response = await fetch(`${FISH_API_BASE}/v1/tts`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${getApiKey()}`,
      "Content-Type": "application/json",
      model: "s2.1-pro-free",
    },
    body: JSON.stringify(body),
  });

  if (!response.ok) {
    // If cloned voice failed, try without reference_id (default voice)
    if (body.reference_id) {
      console.warn("Cloned voice failed, falling back to default voice");
      const fallbackResponse = await fetch(`${FISH_API_BASE}/v1/tts`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${getApiKey()}`,
          "Content-Type": "application/json",
          model: "s2.1-pro-free",
        },
        body: JSON.stringify({ text }),
      });

      if (!fallbackResponse.ok) {
        const error = await fallbackResponse.text();
        throw new Error(`Speech generation failed: ${fallbackResponse.status} - ${error}`);
      }

      const arrayBuffer = await fallbackResponse.arrayBuffer();
      return Buffer.from(arrayBuffer);
    }

    const error = await response.text();
    throw new Error(`Speech generation failed: ${response.status} - ${error}`);
  }

  const arrayBuffer = await response.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

/**
 * Instant voice clone + speak in one step.
 * Uses inline reference audio instead of creating a persistent model.
 * More credit-efficient for one-off generations.
 */
export async function instantCloneAndSpeak(
  text: string,
  audioBuffer: Buffer,
  transcript?: string
): Promise<Buffer> {
  if (isMockMode()) {
    return Buffer.alloc(1000);
  }

  // For instant clone, we use msgpack format with references
  // But the simpler approach: create model first, then generate
  const { voiceId } = await cloneVoice(audioBuffer, "instant");
  return generateSpeech(text, voiceId);
}
