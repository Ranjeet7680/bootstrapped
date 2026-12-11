"use client";

import { motion, AnimatePresence } from "framer-motion";
import { BrowserPermissionState, useSettings } from "@/context/SettingsContext";
import {
    X,
    Moon,
    Sun,
    Monitor,
    Clock,
    Palette,
    CloudLightning,
    ArrowUpRight,
    Wind,
    Compass,
    MapPin,
    Navigation,
    Bell,
    Mic,
    Clipboard,
    Languages,
    ShieldCheck,
    Loader2,
} from "lucide-react";
import Link from "next/link";
import { useState, useEffect, useMemo } from "react";
import {
    StormGeoJsonResponse,
    groupStormFeatures,
    getCategoryMeta,
    formatWind,
} from "@/lib/storm-tracker";

interface StormApiResponse extends StormGeoJsonResponse {
    _meta?: {
        sourceMode?: "live" | "demo" | "live_error";
        hasServerApiKey?: boolean;
    };
}

function getPermissionBadgeClass(state: BrowserPermissionState): string {
    switch (state) {
        case "granted":
            return "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30";
        case "denied":
            return "bg-red-500/15 text-red-700 dark:text-red-300 border-red-500/30";
        case "prompt":
            return "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30";
        default:
            return "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30";
    }
}

export const SettingsModal = () => {
    const {
        theme, setTheme,
        language, setLanguage,
        font, setFont,
        weatherUnit, setWeatherUnit,
        isSettingsOpen, toggleSettings,
        t, translateText,
        permissions, refreshPermissions,
        requestNotificationPermission,
        requestMicrophonePermission,
        location, localWeather,
        locationLoading, locationError,
        isWatchingLocation,
        requestCurrentLocation,
        startWatchingLocation,
        stopWatchingLocation,
    } = useSettings();

    const [time, setTime] = useState<Date | null>(null);
    const [stormData, setStormData] = useState<StormApiResponse | null>(null);
    const [stormLoading, setStormLoading] = useState(false);

    const [phraseInput, setPhraseInput] = useState("Tropical storm warning active near coast");
    const [translatedOutput, setTranslatedOutput] = useState<string>("");
    const [translateProvider, setTranslateProvider] = useState<string>("");
    const [translating, setTranslating] = useState(false);

    useEffect(() => {
        setTime(new Date());
        const timer = setInterval(() => setTime(new Date()), 1000);
        return () => clearInterval(timer);
    }, []);

    useEffect(() => {
        if (!isSettingsOpen) return;
        refreshPermissions();
        let cancelled = false;
        const loadStorms = async () => {
            setStormLoading(true);
            try {
                const res = await fetch("/api/storms?feature_types=current_position,wind_radii");
                if (!res.ok) return;
                const data = (await res.json()) as StormApiResponse;
                if (!cancelled) setStormData(data);
            } catch {
                // Keep widget resilient if offline
            } finally {
                if (!cancelled) setStormLoading(false);
            }
        };
        loadStorms();
        return () => {
            cancelled = true;
        };
    }, [isSettingsOpen, refreshPermissions]);

    useEffect(() => {
        if (!isSettingsOpen) return;
        if (language === "en") {
            setTranslatedOutput(phraseInput);
            setTranslateProvider("identity");
            return;
        }
        let cancelled = false;
        const run = async () => {
            setTranslating(true);
            try {
                const res = await translateText(phraseInput, language);
                if (!cancelled) {
                    setTranslatedOutput(res.translated);
                    setTranslateProvider(res.provider);
                }
            } catch {
                if (!cancelled) setTranslatedOutput("");
            } finally {
                if (!cancelled) setTranslating(false);
            }
        };
        run();
        return () => {
            cancelled = true;
        };
    }, [isSettingsOpen, language, phraseInput, translateText]);

    const groupedStorms = useMemo(() => {
        if (!stormData?.features) return [];
        return groupStormFeatures(stormData.features);
    }, [stormData]);

    const topStorm = groupedStorms[0] ?? null;
    const topStormCat = topStorm ? getCategoryMeta(topStorm.category, topStorm.windKts) : null;

    const sendTestNotification = () => {
        if (typeof Notification !== "undefined" && Notification.permission === "granted") {
            new Notification("Storm Tracker Alert", {
                body: topStorm
                    ? `${topStorm.name} (${topStorm.stormId}) · ${formatWind(topStorm.windKts, weatherUnit)}`
                    : "Browser storm alert notifications are enabled.",
            });
        }
    };

    return (
        <AnimatePresence>
            {isSettingsOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={toggleSettings}
                        className="absolute inset-0 bg-black/60 backdrop-blur-md"
                    />

                    {/* Modal Card */}
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: 20 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: 20 }}
                        className="w-full max-w-lg z-10"
                    >
                        <div className="bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-black/10 dark:border-white/10 shadow-2xl rounded-3xl overflow-hidden text-gray-900 dark:text-white">
                            {/* Header */}
                            <div className="p-5 sm:p-6 border-b border-black/10 dark:border-white/10 flex justify-between items-center bg-gray-50/80 dark:bg-slate-800/50">
                                <h2 className="text-xl font-bold font-heading flex items-center gap-2 text-gray-900 dark:text-white">
                                    <Palette className="w-5 h-5 text-primary-start" />
                                    {t("Customization & Settings")}
                                </h2>
                                <button
                                    onClick={toggleSettings}
                                    aria-label="Close settings"
                                    className="p-2 hover:bg-black/5 dark:hover:bg-white/10 rounded-full transition-colors text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            {/* Body */}
                            <div className="p-5 sm:p-6 space-y-6 max-h-[75vh] overflow-y-auto">

                                {/* Time Widget */}
                                <div className="flex items-center justify-between p-4 bg-gray-100 dark:bg-slate-800/80 rounded-2xl border border-gray-200 dark:border-slate-700/80 shadow-sm">
                                    <div className="flex items-center gap-3">
                                        <div className="p-2.5 bg-primary-start/15 text-primary-start dark:text-accent rounded-xl">
                                            <Clock className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                {t("Current Time")}
                                            </p>
                                            <p className="text-base sm:text-lg font-mono font-extrabold text-gray-900 dark:text-white">
                                                {time ? time.toLocaleTimeString() : "--:--:--"}
                                            </p>
                                        </div>
                                    </div>
                                    <p className="text-xs sm:text-sm font-semibold text-gray-600 dark:text-gray-300">
                                        {time ? time.toDateString() : ""}
                                    </p>
                                </div>

                                {/* Weather & Storm Tracker Widget */}
                                <div className="p-4 bg-gray-100 dark:bg-slate-800/80 rounded-2xl border border-gray-200 dark:border-slate-700/80 shadow-sm space-y-3">
                                    <div className="flex items-center justify-between gap-3">
                                        <div className="flex items-center gap-3 min-w-0">
                                            <div className="p-2.5 bg-cyan-500/15 text-cyan-600 dark:text-cyan-400 rounded-xl shrink-0">
                                                <CloudLightning className="w-5 h-5" />
                                            </div>
                                            <div className="min-w-0">
                                                <div className="flex items-center gap-2">
                                                    <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider truncate">
                                                        {t("Weather & Storm Tracker")}
                                                    </p>
                                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary-start/15 text-primary-start dark:text-accent uppercase">
                                                        {stormData?._meta?.sourceMode === "live" ? "Live" : "Demo"}
                                                    </span>
                                                </div>
                                                <p className="text-sm sm:text-base font-bold text-gray-900 dark:text-white truncate">
                                                    {stormLoading && !stormData
                                                        ? "Checking active cyclones..."
                                                        : stormData
                                                        ? `${stormData.metadata.active_storms} Active Storm${stormData.metadata.active_storms === 1 ? "" : "s"} (${stormData.metadata.mode})`
                                                        : "OpenWeather GeoJSON Ready"}
                                                </p>
                                            </div>
                                        </div>

                                        <Link
                                            href="/weather"
                                            onClick={toggleSettings}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-semibold bg-primary-start text-white hover:opacity-90 transition-opacity shrink-0"
                                        >
                                            <span>{t("Open Map")}</span>
                                            <ArrowUpRight className="w-3.5 h-3.5" />
                                        </Link>
                                    </div>

                                    {topStorm && topStormCat && (
                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-gray-200/80 dark:border-slate-700/80 text-xs">
                                            <div className="flex items-center gap-2">
                                                <span
                                                    className={`px-2 py-0.5 rounded-full border font-bold text-[11px] ${topStormCat.badgeClass}`}
                                                >
                                                    {topStormCat.shortLabel}
                                                </span>
                                                <span className="font-semibold text-gray-800 dark:text-gray-100">
                                                    {topStorm.name}
                                                </span>
                                                <span className="text-gray-500 dark:text-gray-400 font-mono uppercase">
                                                    {topStorm.stormId} · {topStorm.basinInfo.region}
                                                </span>
                                            </div>
                                            <span className="inline-flex items-center gap-1 font-semibold text-gray-700 dark:text-gray-200">
                                                <Wind className="w-3.5 h-3.5 text-cyan-500" />
                                                {formatWind(topStorm.windKts, weatherUnit)}
                                            </span>
                                        </div>
                                    )}
                                </div>

                                {/* Location Tracking & Local Weather */}
                                <div className="p-4 bg-gray-100 dark:bg-slate-800/80 rounded-2xl border border-gray-200 dark:border-slate-700/80 shadow-sm space-y-3">
                                    <div className="flex items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <div className="p-2 bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 rounded-xl">
                                                <MapPin className="w-4 h-4" />
                                            </div>
                                            <div>
                                                <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                                    {t("Location Tracking")}
                                                </p>
                                                <p className="text-xs font-semibold text-gray-800 dark:text-gray-200">
                                                    {location
                                                        ? `${location.latitude.toFixed(4)}°, ${location.longitude.toFixed(4)}° (±${location.accuracy}m)`
                                                        : "Not tracked yet"}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={requestCurrentLocation}
                                                disabled={locationLoading}
                                                className="px-2.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-60 inline-flex items-center gap-1"
                                            >
                                                {locationLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Navigation className="w-3.5 h-3.5" />}
                                                <span>Locate</span>
                                            </button>
                                            <button
                                                type="button"
                                                onClick={isWatchingLocation ? stopWatchingLocation : startWatchingLocation}
                                                className={`px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors ${
                                                    isWatchingLocation
                                                        ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                                                        : "bg-white/60 dark:bg-white/5 border-gray-300 dark:border-white/10 text-gray-700 dark:text-gray-200"
                                                }`}
                                            >
                                                {isWatchingLocation ? "Stop Watch" : "Watch Live"}
                                            </button>
                                        </div>
                                    </div>

                                    {localWeather && (
                                        <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-200/80 dark:border-slate-700/80 text-xs text-gray-700 dark:text-gray-300">
                                            <span className="font-semibold">
                                                {localWeather.locationName}: {localWeather.tempC !== null ? `${localWeather.tempC}°C` : "—"} · {localWeather.condition}
                                            </span>
                                            <span>
                                                Wind: {formatWind(localWeather.windKts, weatherUnit)}
                                                {localWeather.humidity !== null ? ` · RH ${localWeather.humidity}%` : ""}
                                            </span>
                                        </div>
                                    )}

                                    {locationError && (
                                        <p className="text-[11px] text-red-600 dark:text-red-400">
                                            {locationError}
                                        </p>
                                    )}
                                </div>

                                {/* Browser Permissions */}
                                <div>
                                    <div className="flex items-center justify-between mb-3">
                                        <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider flex items-center gap-1.5">
                                            <ShieldCheck className="w-3.5 h-3.5" />
                                            {t("Browser Permissions")}
                                        </h3>
                                        <button
                                            type="button"
                                            onClick={refreshPermissions}
                                            className="text-[11px] font-semibold text-primary-start dark:text-accent hover:underline"
                                        >
                                            Refresh
                                        </button>
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs">
                                            <div className="flex items-center gap-2 font-semibold">
                                                <MapPin className="w-3.5 h-3.5 text-emerald-500" />
                                                <span>Geolocation</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getPermissionBadgeClass(permissions.geolocation)}`}>
                                                    {permissions.geolocation}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={requestCurrentLocation}
                                                    className="px-2 py-1 rounded-lg bg-primary-start text-white text-[11px] font-semibold"
                                                >
                                                    Allow
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs">
                                            <div className="flex items-center gap-2 font-semibold">
                                                <Bell className="w-3.5 h-3.5 text-amber-500" />
                                                <span>Storm Notifications</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getPermissionBadgeClass(permissions.notifications)}`}>
                                                    {permissions.notifications}
                                                </span>
                                                {permissions.notifications === "granted" ? (
                                                    <button
                                                        type="button"
                                                        onClick={sendTestNotification}
                                                        className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[11px] font-semibold"
                                                    >
                                                        Test
                                                    </button>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        onClick={requestNotificationPermission}
                                                        className="px-2 py-1 rounded-lg bg-primary-start text-white text-[11px] font-semibold"
                                                    >
                                                        Allow
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs">
                                            <div className="flex items-center gap-2 font-semibold">
                                                <Mic className="w-3.5 h-3.5 text-purple-500" />
                                                <span>Microphone (Voice AI)</span>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getPermissionBadgeClass(permissions.microphone)}`}>
                                                    {permissions.microphone}
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={requestMicrophonePermission}
                                                    className="px-2 py-1 rounded-lg bg-primary-start text-white text-[11px] font-semibold"
                                                >
                                                    Allow
                                                </button>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10 text-xs">
                                            <div className="flex items-center gap-2 font-semibold">
                                                <Clipboard className="w-3.5 h-3.5 text-cyan-500" />
                                                <span>Clipboard Read</span>
                                            </div>
                                            <span className={`px-2 py-0.5 rounded-full border text-[10px] font-bold uppercase ${getPermissionBadgeClass(permissions.clipboard)}`}>
                                                {permissions.clipboard}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* Weather Units */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                                        {t("Weather Units")}
                                    </h3>
                                    <div className="grid grid-cols-2 gap-3">
                                        {(
                                            [
                                                { id: "nautical", label: "Nautical (kt / nm)", sub: "Standard meteorological" },
                                                { id: "metric", label: "Metric (km/h / km)", sub: "Converted for display" },
                                            ] as const
                                        ).map((u) => {
                                            const isActive = weatherUnit === u.id;
                                            return (
                                                <button
                                                    key={u.id}
                                                    onClick={() => setWeatherUnit(u.id)}
                                                    className={`flex items-center gap-2.5 p-3 rounded-2xl border text-left transition-all ${
                                                        isActive
                                                            ? "bg-primary-start text-white border-primary-start shadow-md shadow-primary-start/20 scale-[1.01]"
                                                            : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10"
                                                    }`}
                                                >
                                                    <Compass className="w-4 h-4 shrink-0" />
                                                    <div className="min-w-0">
                                                        <div className="font-semibold text-xs truncate">{u.label}</div>
                                                        <div className={`text-[10px] truncate ${isActive ? "text-white/80" : "text-gray-500 dark:text-gray-400"}`}>
                                                            {u.sub}
                                                        </div>
                                                    </div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Appearance / Theme */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                                        {t("Appearance")}
                                    </h3>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(["light", "dark", "system"] as const).map((tOpt) => {
                                            const isActive = theme === tOpt;
                                            return (
                                                <button
                                                    key={tOpt}
                                                    onClick={() => setTheme(tOpt)}
                                                    className={`flex flex-col items-center gap-2 p-3.5 rounded-2xl border font-semibold text-xs transition-all ${
                                                        isActive
                                                            ? "bg-primary-start text-white border-primary-start shadow-md shadow-primary-start/20 scale-[1.02]"
                                                            : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10"
                                                    }`}
                                                >
                                                    {tOpt === "light" && <Sun className="w-5 h-5" />}
                                                    {tOpt === "dark" && <Moon className="w-5 h-5" />}
                                                    {tOpt === "system" && <Monitor className="w-5 h-5" />}
                                                    <span className="capitalize">{tOpt}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Language & Translation API */}
                                <div className="space-y-3">
                                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                                        {t("Language")}
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                                        {(
                                            [
                                                { code: "en", label: "English", flag: "🇺🇸" },
                                                { code: "es", label: "Español", flag: "🇪🇸" },
                                                { code: "fr", label: "Français", flag: "🇫🇷" },
                                                { code: "hi", label: "Hindi", flag: "🇮🇳" },
                                            ] as const
                                        ).map((l) => {
                                            const isActive = language === l.code;
                                            return (
                                                <button
                                                    key={l.code}
                                                    onClick={() => setLanguage(l.code)}
                                                    className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border font-semibold text-xs transition-all ${
                                                        isActive
                                                            ? "bg-primary-start text-white border-primary-start shadow-md shadow-primary-start/20 scale-[1.02]"
                                                            : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10"
                                                    }`}
                                                >
                                                    <span className="text-2xl">{l.flag}</span>
                                                    <span>{l.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Live Translation API Tester */}
                                    <div className="p-3 rounded-2xl bg-gray-100 dark:bg-slate-800/80 border border-gray-200 dark:border-slate-700/80 space-y-2">
                                        <div className="flex items-center justify-between text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                                            <span className="inline-flex items-center gap-1.5">
                                                <Languages className="w-3.5 h-3.5 text-primary-start" />
                                                {t("Live Translator")} (/api/translate)
                                            </span>
                                            {translateProvider && (
                                                <span className="font-mono uppercase text-[10px]">
                                                    {translating ? "translating..." : translateProvider}
                                                </span>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            value={phraseInput}
                                            onChange={(e) => setPhraseInput(e.target.value)}
                                            placeholder="Enter phrase to translate..."
                                            className="w-full px-3 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-gray-200 dark:border-white/10 text-gray-900 dark:text-white"
                                        />
                                        <p className="text-xs font-medium text-gray-800 dark:text-gray-200 min-h-[1.25rem]">
                                            {translating ? "Translating..." : translatedOutput || phraseInput}
                                        </p>
                                    </div>
                                </div>

                                {/* Typography / Font */}
                                <div>
                                    <h3 className="text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-3">
                                        {t("Typography")}
                                    </h3>
                                    <div className="grid grid-cols-3 gap-3">
                                        {(["sans", "serif", "mono"] as const).map((f) => {
                                            const isActive = font === f;
                                            return (
                                                <button
                                                    key={f}
                                                    onClick={() => setFont(f)}
                                                    className={`p-3.5 rounded-2xl border font-semibold text-xs transition-all ${
                                                        isActive
                                                            ? "bg-primary-start text-white border-primary-start shadow-md shadow-primary-start/20 scale-[1.02]"
                                                            : "bg-gray-100 dark:bg-white/5 border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/10"
                                                    }`}
                                                    style={{ fontFamily: f === 'mono' ? 'monospace' : f === 'serif' ? 'serif' : 'sans-serif' }}
                                                >
                                                    Aa ({f})
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
