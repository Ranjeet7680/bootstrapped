"use client";

import { MotionConfig } from "framer-motion";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import type { WeatherUnit } from "@/lib/storm-tracker";
import { getStaticTranslation, SupportedLanguage, translateViaApi } from "@/lib/i18n";

type Theme = "dark" | "light" | "system";
type Language = SupportedLanguage;
type Font = "sans" | "serif" | "mono";

export type BrowserPermissionState = "granted" | "denied" | "prompt" | "unsupported" | "unknown";

export interface BrowserPermissionsSnapshot {
    geolocation: BrowserPermissionState;
    notifications: BrowserPermissionState;
    microphone: BrowserPermissionState;
    clipboard: BrowserPermissionState;
}

export interface TrackedLocation {
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: number;
}

export interface LocalWeatherSnapshot {
    provider: string;
    locationName: string;
    country: string;
    tempC: number | null;
    windMs: number | null;
    windKts: number | null;
    humidity: number | null;
    condition: string;
}

interface SettingsContextType {
    theme: Theme;
    setTheme: (theme: Theme) => void;
    language: Language;
    setLanguage: (lang: Language) => void;
    font: Font;
    setFont: (font: Font) => void;
    weatherUnit: WeatherUnit;
    setWeatherUnit: (unit: WeatherUnit) => void;
    isSettingsOpen: boolean;
    toggleSettings: () => void;

    // Translation API helpers
    t: (text: string) => string;
    translateText: (text: string, targetLang?: Language) => Promise<{ translated: string; provider: string }>;

    // Browser Permissions
    permissions: BrowserPermissionsSnapshot;
    refreshPermissions: () => Promise<void>;
    requestNotificationPermission: () => Promise<BrowserPermissionState>;
    requestMicrophonePermission: () => Promise<BrowserPermissionState>;

    // Location Tracking & Local Weather
    location: TrackedLocation | null;
    localWeather: LocalWeatherSnapshot | null;
    locationLoading: boolean;
    locationError: string | null;
    isWatchingLocation: boolean;
    requestCurrentLocation: () => void;
    startWatchingLocation: () => void;
    stopWatchingLocation: () => void;
}

const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

async function queryPermissionSafe(name: PermissionName | "microphone" | "clipboard-read"): Promise<BrowserPermissionState> {
    if (typeof navigator === "undefined" || !("permissions" in navigator)) {
        return "unsupported";
    }
    try {
        const status = await navigator.permissions.query({ name: name as PermissionName });
        return status.state as BrowserPermissionState;
    } catch {
        return "unsupported";
    }
}

async function readBrowserPermissions(): Promise<BrowserPermissionsSnapshot> {
    const geoSupported = typeof navigator !== "undefined" && "geolocation" in navigator;
    const geoState = geoSupported ? await queryPermissionSafe("geolocation") : "unsupported";

    let notifState: BrowserPermissionState = "unsupported";
    if (typeof Notification !== "undefined") {
        notifState =
            Notification.permission === "default"
                ? "prompt"
                : (Notification.permission as BrowserPermissionState);
    }

    const micState =
        typeof navigator !== "undefined" && navigator.mediaDevices
            ? await queryPermissionSafe("microphone")
            : "unsupported";

    const clipState =
        typeof navigator !== "undefined" && navigator.clipboard
            ? await queryPermissionSafe("clipboard-read")
            : "unsupported";

    return {
        geolocation: geoState,
        notifications: notifState,
        microphone: micState,
        clipboard: clipState,
    };
}

export const SettingsProvider = ({ children }: { children: React.ReactNode }) => {
    const [theme, setTheme] = useState<Theme>("dark");
    const [language, setLanguage] = useState<Language>("en");
    const [font, setFont] = useState<Font>("sans");
    const [weatherUnit, setWeatherUnit] = useState<WeatherUnit>("nautical");
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);

    const [translationCache, setTranslationCache] = useState<Record<string, string>>({});

    const [permissions, setPermissions] = useState<BrowserPermissionsSnapshot>({
        geolocation: "unknown",
        notifications: "unknown",
        microphone: "unknown",
        clipboard: "unknown",
    });

    const [location, setLocation] = useState<TrackedLocation | null>(null);
    const [localWeather, setLocalWeather] = useState<LocalWeatherSnapshot | null>(null);
    const [locationLoading, setLocationLoading] = useState(false);
    const [locationError, setLocationError] = useState<string | null>(null);
    const [isWatchingLocation, setIsWatchingLocation] = useState(false);
    const watchIdRef = useRef<number | null>(null);

    // Apply Theme
    useEffect(() => {
        const root = window.document.documentElement;
        root.classList.remove("dark", "light");
        if (theme === "system") {
            const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
                ? "dark"
                : "light";
            root.classList.add(systemTheme);
        } else {
            root.classList.add(theme);
        }
    }, [theme]);

    // Apply Language
    useEffect(() => {
        document.documentElement.lang = language;
    }, [language]);

    // Apply Font
    useEffect(() => {
        const root = window.document.documentElement;
        const fontValue = font === "mono" ? "monospace" : font === "serif" ? "serif" : "var(--font-inter), sans-serif";
        root.style.setProperty("--font-sans", fontValue);
        root.style.setProperty("--font-heading", fontValue);
    }, [font]);

    const refreshPermissions = useCallback(async () => {
        if (typeof window === "undefined") return;
        const snapshot = await readBrowserPermissions();
        setPermissions(snapshot);
    }, []);

    useEffect(() => {
        let active = true;
        readBrowserPermissions().then((snapshot) => {
            if (active) setPermissions(snapshot);
        });
        return () => {
            active = false;
        };
    }, []);

    useEffect(() => {
        return () => {
            if (watchIdRef.current !== null && typeof navigator !== "undefined" && "geolocation" in navigator) {
                navigator.geolocation.clearWatch(watchIdRef.current);
            }
        };
    }, []);

    const fetchLocalWeather = useCallback(async (lat: number, lon: number) => {
        try {
            const res = await fetch(`/api/weather/local?lat=${lat}&lon=${lon}`);
            if (!res.ok) return;
            const data = (await res.json()) as LocalWeatherSnapshot;
            setLocalWeather(data);
        } catch {
            // Keep UI resilient if local weather fails
        }
    }, []);

    const handlePositionSuccess = useCallback(
        (pos: GeolocationPosition) => {
            const nextLoc: TrackedLocation = {
                latitude: pos.coords.latitude,
                longitude: pos.coords.longitude,
                accuracy: Math.round(pos.coords.accuracy),
                timestamp: pos.timestamp,
            };
            setLocation(nextLoc);
            setLocationLoading(false);
            setLocationError(null);
            fetchLocalWeather(nextLoc.latitude, nextLoc.longitude);
            refreshPermissions();
        },
        [fetchLocalWeather, refreshPermissions]
    );

    const handlePositionError = useCallback(
        (err: GeolocationPositionError) => {
            setLocationLoading(false);
            setLocationError(err.message || "Unable to access location.");
            refreshPermissions();
        },
        [refreshPermissions]
    );

    const requestCurrentLocation = useCallback(() => {
        if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
            setLocationError("Geolocation is not supported in this browser.");
            return;
        }
        setLocationLoading(true);
        setLocationError(null);
        navigator.geolocation.getCurrentPosition(handlePositionSuccess, handlePositionError, {
            enableHighAccuracy: true,
            timeout: 12000,
            maximumAge: 60000,
        });
    }, [handlePositionError, handlePositionSuccess]);

    const startWatchingLocation = useCallback(() => {
        if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
            setLocationError("Geolocation is not supported in this browser.");
            return;
        }
        if (watchIdRef.current !== null) {
            navigator.geolocation.clearWatch(watchIdRef.current);
        }
        setLocationLoading(true);
        setLocationError(null);
        setIsWatchingLocation(true);
        watchIdRef.current = navigator.geolocation.watchPosition(handlePositionSuccess, handlePositionError, {
            enableHighAccuracy: true,
            timeout: 15000,
            maximumAge: 30000,
        });
    }, [handlePositionError, handlePositionSuccess]);

    const stopWatchingLocation = useCallback(() => {
        if (watchIdRef.current !== null && typeof navigator !== "undefined" && "geolocation" in navigator) {
            navigator.geolocation.clearWatch(watchIdRef.current);
            watchIdRef.current = null;
        }
        setIsWatchingLocation(false);
    }, []);

    const requestNotificationPermission = useCallback(async (): Promise<BrowserPermissionState> => {
        if (typeof Notification === "undefined") {
            return "unsupported";
        }
        try {
            const result = await Notification.requestPermission();
            const mapped: BrowserPermissionState =
                result === "default" ? "prompt" : (result as BrowserPermissionState);
            await refreshPermissions();
            return mapped;
        } catch {
            return "denied";
        }
    }, [refreshPermissions]);

    const requestMicrophonePermission = useCallback(async (): Promise<BrowserPermissionState> => {
        if (typeof navigator === "undefined" || !navigator.mediaDevices?.getUserMedia) {
            return "unsupported";
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            stream.getTracks().forEach((track) => track.stop());
            await refreshPermissions();
            return "granted";
        } catch {
            await refreshPermissions();
            return "denied";
        }
    }, [refreshPermissions]);

    const t = useCallback(
        (text: string): string => {
            if (language === "en") return text;
            const cacheKey = `${language}:${text}`;
            if (translationCache[cacheKey]) return translationCache[cacheKey];
            return getStaticTranslation(text, language);
        },
        [language, translationCache]
    );

    const translateText = useCallback(
        async (text: string, targetLang?: Language): Promise<{ translated: string; provider: string }> => {
            const lang = targetLang ?? language;
            if (!text.trim() || lang === "en") {
                return { translated: text, provider: "identity" };
            }
            const cacheKey = `${lang}:${text}`;
            if (translationCache[cacheKey]) {
                return { translated: translationCache[cacheKey], provider: "cache" };
            }
            const data = await translateViaApi([text], lang, "en");
            const translated = data.translations?.[0] ?? text;
            setTranslationCache((prev) => ({ ...prev, [cacheKey]: translated }));
            return { translated, provider: data.provider || "api" };
        },
        [language, translationCache]
    );

    const toggleSettings = () => setIsSettingsOpen((prev) => !prev);

    return (
        <MotionConfig reducedMotion="user">
            <SettingsContext.Provider
                value={{
                    theme,
                    setTheme,
                    language,
                    setLanguage,
                    font,
                    setFont,
                    weatherUnit,
                    setWeatherUnit,
                    isSettingsOpen,
                    toggleSettings,
                    t,
                    translateText,
                    permissions,
                    refreshPermissions,
                    requestNotificationPermission,
                    requestMicrophonePermission,
                    location,
                    localWeather,
                    locationLoading,
                    locationError,
                    isWatchingLocation,
                    requestCurrentLocation,
                    startWatchingLocation,
                    stopWatchingLocation,
                }}
            >
                {children}
            </SettingsContext.Provider>
        </MotionConfig>
    );
};

export const useSettings = () => {
    const context = useContext(SettingsContext);
    if (context === undefined) {
        throw new Error("useSettings must be used within a SettingsProvider");
    }
    return context;
};
