import { NextResponse } from "next/server";
import OpenAI from "openai";

export type SupportedLang = "en" | "es" | "fr" | "hi";

const SUPPORTED_LANGS = new Set<SupportedLang>(["en", "es", "fr", "hi"]);

const LANG_NAMES: Record<SupportedLang, string> = {
    en: "English",
    es: "Spanish",
    fr: "French",
    hi: "Hindi",
};

// Built-in dictionary for instant, deterministic UI translations when offline or unkeyed
const DICTIONARY: Record<string, Partial<Record<SupportedLang, string>>> = {
    "Customization & Settings": {
        es: "Personalización y Configuración",
        fr: "Personnalisation et Paramètres",
        hi: "अनुकूलन और सेटिंग्स",
    },
    "Current Time": {
        es: "Hora Actual",
        fr: "Heure Actuelle",
        hi: "वर्तमान समय",
    },
    "Weather & Storm Tracker": {
        es: "Clima y Rastreador de Tormentas",
        fr: "Météo et Suivi des Tempêtes",
        hi: "मौसम और तूफान ट्रैकर",
    },
    "Weather Units": {
        es: "Unidades Meteorológicas",
        fr: "Unités Météo",
        hi: "मौसम इकाइयाँ",
    },
    "Appearance": {
        es: "Apariencia",
        fr: "Apparence",
        hi: "दिखावट",
    },
    "Language": {
        es: "Idioma",
        fr: "Langue",
        hi: "भाषा",
    },
    "Typography": {
        es: "Tipografía",
        fr: "Typographie",
        hi: "टाइपोग्राफी",
    },
    "Browser Permissions": {
        es: "Permisos del Navegador",
        fr: "Autorisations du Navigateur",
        hi: "ब्राउज़र अनुमतियाँ",
    },
    "Location Tracking": {
        es: "Seguimiento de Ubicación",
        fr: "Suivi de Localisation",
        hi: "लोकेशन ट्रैकिंग",
    },
    "Open Map": {
        es: "Abrir Mapa",
        fr: "Ouvrir la Carte",
        hi: "मानचित्र खोलें",
    },
    "Storm Tracker": {
        es: "Rastreador de Tormentas",
        fr: "Suivi des Tempêtes",
        hi: "तूफान ट्रैकर",
    },
    "Live / Demo Map": {
        es: "Mapa en Vivo / Demo",
        fr: "Carte en Direct / Démo",
        hi: "लाइव / डेमो मानचित्र",
    },
    "API Integration Guide": {
        es: "Guía de Integración API",
        fr: "Guide d'Intégration API",
        hi: "API एकीकरण गाइड",
    },
};

async function translateViaMyMemory(text: string, targetLang: SupportedLang, sourceLang = "en"): Promise<string | null> {
    if (!text.trim() || targetLang === sourceLang) return text;
    try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(text)}&langpair=${encodeURIComponent(sourceLang)}|${encodeURIComponent(targetLang)}`;
        const res = await fetch(url, { next: { revalidate: 3600 } });
        if (!res.ok) return null;
        const data = await res.json();
        const translated = data?.responseData?.translatedText;
        if (typeof translated === "string" && translated.trim()) {
            return translated;
        }
        return null;
    } catch {
        return null;
    }
}

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const targetLang = (body?.targetLang || "en") as SupportedLang;
        const sourceLang = (body?.sourceLang || "en") as string;
        const rawTexts: string[] = Array.isArray(body?.texts)
            ? body.texts.map(String)
            : typeof body?.text === "string"
            ? [body.text]
            : [];

        if (!SUPPORTED_LANGS.has(targetLang)) {
            return NextResponse.json({ error: "Unsupported target language" }, { status: 400 });
        }

        if (rawTexts.length === 0) {
            return NextResponse.json({ translations: [], provider: "none" });
        }

        const cappedTexts = rawTexts.slice(0, 25);

        if (targetLang === sourceLang) {
            return NextResponse.json({ translations: cappedTexts, provider: "identity" });
        }

        // Check if every string is in the built-in dictionary first
        const dictHits = cappedTexts.map((txt) => DICTIONARY[txt]?.[targetLang] ?? null);
        if (dictHits.every((hit) => hit !== null)) {
            return NextResponse.json({
                translations: dictHits as string[],
                provider: "dictionary",
            });
        }

        // Try OpenAI if a real key is configured
        const openaiKey = process.env.OPENAI_API_KEY?.trim();
        if (openaiKey && !openaiKey.startsWith("sk-mnopqrst")) {
            try {
                const openai = new OpenAI({ apiKey: openaiKey });
                const completion = await openai.chat.completions.create({
                    model: "gpt-4o-mini",
                    temperature: 0.2,
                    response_format: { type: "json_object" },
                    messages: [
                        {
                            role: "system",
                            content: `Translate each string in the JSON array "texts" into ${LANG_NAMES[targetLang]}. Return ONLY JSON of the form {"translations": ["..."]} preserving the exact order and array length.`,
                        },
                        {
                            role: "user",
                            content: JSON.stringify({ texts: cappedTexts }),
                        },
                    ],
                });

                const parsed = JSON.parse(completion.choices[0]?.message?.content || "{}");
                if (Array.isArray(parsed.translations) && parsed.translations.length === cappedTexts.length) {
                    return NextResponse.json({
                        translations: parsed.translations.map(String),
                        provider: "openai",
                    });
                }
            } catch {
                // Fall through to MyMemory / dictionary
            }
        }

        // Try MyMemory Translation API for uncached strings, falling back to dictionary or source text
        const results = await Promise.all(
            cappedTexts.map(async (txt, idx) => {
                if (dictHits[idx]) return dictHits[idx] as string;
                const mm = await translateViaMyMemory(txt, targetLang, sourceLang);
                return mm ?? txt;
            })
        );

        return NextResponse.json({
            translations: results,
            provider: "mymemory",
        });
    } catch (error) {
        return NextResponse.json(
            { error: error instanceof Error ? error.message : "Translation failed" },
            { status: 500 }
        );
    }
}
