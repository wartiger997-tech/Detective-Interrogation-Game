import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const maxDuration = 30;

const VoiceSchema = z.object({
  text: z.string().min(1).max(600),
  suspectId: z.string().min(1),
});

/**
 * Optional ElevenLabs TTS. If no key/voice is configured the client falls back
 * to the browser's Web Speech API (free, on-device).
 */
export async function POST(req: Request) {
  const apiKey = process.env.ELEVENLABS_API_KEY;
  const voiceId = process.env.ELEVENLABS_VOICE_ID;
  if (!apiKey || !voiceId) {
    return NextResponse.json(
      { ok: false, error: { code: "voice_not_configured", message: "Voice acting is not configured." } },
      { status: 501 },
    );
  }

  const parsed = VoiceSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: { code: "invalid_request", message: "Invalid voice request." } },
      { status: 400 },
    );
  }

  try {
    const res = await fetch(
      `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}?output_format=mp3_44100_128`,
      {
        method: "POST",
        headers: {
          "xi-api-key": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: parsed.data.text,
          model_id: "eleven_multilingual_v2",
          voice_settings: { stability: 0.5, similarity_boost: 0.75 },
        }),
      },
    );
    if (!res.ok) {
      return NextResponse.json(
        { ok: false, error: { code: "voice_failed", message: "Voice provider error." } },
        { status: 502 },
      );
    }
    const audio = await res.arrayBuffer();
    return new NextResponse(audio, {
      headers: {
        "Content-Type": "audio/mpeg",
        "Cache-Control": "no-store",
      },
    });
  } catch (err) {
    console.error("[voice]", err);
    return NextResponse.json(
      { ok: false, error: { code: "voice_failed", message: "Voice provider unreachable." } },
      { status: 502 },
    );
  }
}