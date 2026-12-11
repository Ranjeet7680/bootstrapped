export type SupportedLanguage = "en" | "es" | "fr" | "hi";

export const STATIC_UI_TRANSLATIONS: Record<string, Partial<Record<SupportedLanguage, string>>> = {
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
    "Live Translator": {
        es: "Traductor en Vivo",
        fr: "Traducteur en Direct",
        hi: "लाइव अनुवादक",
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
    "Active Cyclones": {
        es: "Ciclones Activos",
        fr: "Cyclones Actifs",
        hi: "सक्रिय चक्रवात",
    },
    "Track My Location": {
        es: "Rastrear Mi Ubicación",
        fr: "Suivre Ma Position",
        hi: "मेरी लोकेशन ट्रैक करें",
    },
    "Stop Tracking": {
        es: "Detener Rastreo",
        fr: "Arrêter le Suivi",
        hi: "ट्रैकिंग रोकें",
    },
};

export function getStaticTranslation(text: string, lang: SupportedLanguage): string {
    if (lang === "en") return text;
    return STATIC_UI_TRANSLATIONS[text]?.[lang] ?? text;
}

export async function translateViaApi(
    texts: string[],
    targetLang: SupportedLanguage,
    sourceLang: SupportedLanguage = "en"
): Promise<{ translations: string[]; provider: string }> {
    const res = await fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ texts, targetLang, sourceLang }),
    });
    if (!res.ok) {
        throw new Error(`Translation API returned HTTP ${res.status}`);
    }
    return res.json();
}
