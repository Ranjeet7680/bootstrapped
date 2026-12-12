import { NextResponse } from "next/server";
import OpenAI from "openai";

const LANG_MAP: Record<string, string> = {
    en: "en",
    es: "es",
    fr: "fr",
    hi: "hi",
};

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const audio = formData.get("audio");
        const lang = String(formData.get("lang") || "en");

        if (!audio || !(audio instanceof File)) {
            return NextResponse.json({ error: "No audio file uploaded." }, { status: 400 });
        }

        const apiKey = process.env.OPENAI_API_KEY?.trim();
        if (!apiKey || apiKey.startsWith("sk-mnopqrst")) {
            return NextResponse.json(
                {
                    error:
                        "This mobile browser lacks built-in Web Speech recognition, and OPENAI_API_KEY is not configured on the server for Whisper fallback. Please use Chrome/Safari or type your message.",
                },
                { status: 501 }
            );
        }

        const openai = new OpenAI({ apiKey });
        const transcription = await openai.audio.transcriptions.create({
            file: audio,
            model: "whisper-1",
            language: LANG_MAP[lang] ?? "en",
        });

        return NextResponse.json({
            text: transcription.text || "",
            provider: "whisper",
        });
    } catch (error) {
        return NextResponse.json(
            {
                error: error instanceof Error ? error.message : "Audio transcription failed.",
            },
            { status: 500 }
        );
    }
}
