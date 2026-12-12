"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { useSettings } from "@/context/SettingsContext";
import {
    BasemapStyle,
    MAP_VIEWPORT_PRESETS,
    WeatherTileOverlay,
} from "@/components/features/StormLeafletMap";
import {
    AVAILABLE_MODELS,
    BASIN_INFO,
    buildStormTrackerUrl,
    DEFAULT_PRODUCT_FEATURES,
    FEATURE_LAYER_ORDER,
    formatDistance,
    formatRadius,
    formatWind,
    getCategoryMeta,
    groupStormFeatures,
    haversineDistanceKm,
    SAFFIR_SIMPSON_SCALE,
    SAMPLE_STORMS_GEOJSON,
    StormFeatureType,
    StormGeoJsonResponse,
} from "@/lib/storm-tracker";

const DynamicStormLeafletMap = dynamic(
    () => import("@/components/features/StormLeafletMap").then((m) => m.StormLeafletMap),
    {
        ssr: false,
        loading: () => (
            <div className="w-full h-[380px] sm:h-[460px] rounded-2xl bg-slate-200/60 dark:bg-slate-900/70 animate-pulse flex items-center justify-center text-xs font-semibold text-gray-500 dark:text-gray-400">
                Loading interactive map tiles...
            </div>
        ),
    }
);
import {
    Activity,
    Bell,
    BookOpen,
    Check,
    CloudLightning,
    Compass,
    Copy,
    Eye,
    EyeOff,
    Globe2,
    KeyRound,
    Languages,
    Layers,
    MapPin,
    Navigation,
    Radio,
    RefreshCw,
    ShieldAlert,
    Wind,
} from "lucide-react";

interface StormApiResponse extends StormGeoJsonResponse {
    _meta?: {
        sourceMode?: "live" | "demo" | "live_error";
        hasServerApiKey?: boolean;
    };
    error?: string;
    details?: string;
}

type QueryMode = "default" | "custom" | "all" | "single_model";
type ActiveTab = "tracker" | "guide";

export const StormTrackerDashboard = () => {
    const {
        theme,
        weatherUnit,
        setWeatherUnit,
        language,
        t,
        translateText,
        permissions,
        requestNotificationPermission,
        location,
        localWeather,
        locationLoading,
        locationError,
        isWatchingLocation,
        requestCurrentLocation,
        startWatchingLocation,
        stopWatchingLocation,
    } = useSettings();

    const [translatedAdvisory, setTranslatedAdvisory] = useState<string | null>(null);
    const [basemapStyle, setBasemapStyle] = useState<BasemapStyle>("auto");
    const [weatherOverlay, setWeatherOverlay] = useState<WeatherTileOverlay>("none");
    const [focusTarget, setFocusTarget] = useState<{
        lat: number;
        lon: number;
        zoom: number;
        nonce: number;
    } | null>(null);

    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

    const [activeTab, setActiveTab] = useState<ActiveTab>("tracker");
    const [queryMode, setQueryMode] = useState<QueryMode>("default");
    const [selectedFeatureTypes, setSelectedFeatureTypes] = useState<StormFeatureType[]>([
        ...DEFAULT_PRODUCT_FEATURES,
    ]);
    const [selectedModel, setSelectedModel] = useState<string>("ECMWF");
    const [apiKeyInput, setApiKeyInput] = useState("");
    const [useDemoMode, setUseDemoMode] = useState(false);
    const [pollMinutes, setPollMinutes] = useState<0 | 30 | 60>(30);

    const [stormData, setStormData] = useState<StormApiResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);
    const [lastGeneratedAt, setLastGeneratedAt] = useState<string | null>(null);
    const [snapshotStatus, setSnapshotStatus] = useState<string>("Ready");

    const [viewportId, setViewportId] = useState<string>("global");
    const [selectedStormId, setSelectedStormId] = useState<string | null>(null);
    const [visibleLayers, setVisibleLayers] = useState<Record<StormFeatureType, boolean>>({
        forecast_cone: true,
        uncertainty_cone: true,
        wind_radii: true,
        forecast_wind_radii: true,
        per_model_tracks: false,
        consensus_track: true,
        forecast_track: true,
        consensus_point: true,
        forecast_point: true,
        current_position: true,
    });
    const [copiedUrl, setCopiedUrl] = useState(false);

    const effectiveFeatureTypesParam = useMemo(() => {
        if (queryMode === "all") return "all";
        if (queryMode === "custom") {
            return selectedFeatureTypes.length > 0 ? selectedFeatureTypes.join(",") : "current_position";
        }
        return undefined;
    }, [queryMode, selectedFeatureTypes]);

    const requestPreviewUrl = useMemo(() => {
        return buildStormTrackerUrl({
            maskApiKey: true,
            featureTypes: queryMode === "single_model" ? undefined : effectiveFeatureTypesParam,
            model: queryMode === "single_model" ? selectedModel : undefined,
        });
    }, [queryMode, effectiveFeatureTypesParam, selectedModel]);

    const fetchStorms = useCallback(async () => {
        setLoading(true);
        setErrorMsg(null);
        try {
            const params = new URLSearchParams();
            if (useDemoMode) params.set("demo", "true");
            if (queryMode === "single_model") {
                params.set("model", selectedModel);
            } else if (effectiveFeatureTypesParam) {
                params.set("feature_types", effectiveFeatureTypesParam);
            }

            const headers: HeadersInit = {};
            if (apiKeyInput.trim() && !useDemoMode) {
                headers["x-openweather-appid"] = apiKeyInput.trim();
            }

            const res = await fetch(`/api/storms?${params.toString()}`, { headers });
            const json = (await res.json()) as StormApiResponse;

            if (!res.ok) {
                setErrorMsg(json.error || `Request failed with HTTP ${res.status}`);
                return;
            }

            setStormData(json);
            const nextGen = json.metadata?.generated_at;
            if (nextGen) {
                if (lastGeneratedAt && lastGeneratedAt === nextGen) {
                    setSnapshotStatus("Snapshot unchanged (previous or current snapshot served)");
                } else {
                    setSnapshotStatus(`Snapshot updated: ${nextGen}`);
                }
                setLastGeneratedAt(nextGen);
            }

            if (queryMode === "all") {
                setVisibleLayers((prev) => ({ ...prev, per_model_tracks: true }));
            }
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : "Failed to fetch storm GeoJSON");
        } finally {
            setLoading(false);
        }
    }, [apiKeyInput, effectiveFeatureTypesParam, lastGeneratedAt, queryMode, selectedModel, useDemoMode]);

    useEffect(() => {
        fetchStorms();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [queryMode, selectedModel, useDemoMode, effectiveFeatureTypesParam]);

    useEffect(() => {
        if (pollMinutes === 0) return;
        const interval = setInterval(() => {
            fetchStorms();
        }, pollMinutes * 60 * 1000);
        return () => clearInterval(interval);
    }, [pollMinutes, fetchStorms]);

    const storms = useMemo(() => {
        if (!stormData?.features) return [];
        return groupStormFeatures(stormData.features);
    }, [stormData]);

    useEffect(() => {
        if (storms.length > 0 && (!selectedStormId || !storms.some((s) => s.stormId === selectedStormId))) {
            setSelectedStormId(storms[0].stormId);
        }
    }, [storms, selectedStormId]);

    const selectedStorm = useMemo(
        () => storms.find((s) => s.stormId === selectedStormId) ?? storms[0] ?? null,
        [storms, selectedStormId]
    );

    const stormDistancesKm = useMemo(() => {
        if (!location) return new Map<string, number>();
        const map = new Map<string, number>();
        for (const s of storms) {
            if (s.currentPosition) {
                map.set(
                    s.stormId,
                    haversineDistanceKm(
                        location.latitude,
                        location.longitude,
                        s.currentPosition[1],
                        s.currentPosition[0]
                    )
                );
            }
        }
        return map;
    }, [location, storms]);

    const nearestStorm = useMemo(() => {
        if (!location || storms.length === 0) return null;
        let best: { storm: (typeof storms)[number]; distanceKm: number } | null = null;
        for (const s of storms) {
            const dist = stormDistancesKm.get(s.stormId);
            if (dist !== undefined && (!best || dist < best.distanceKm)) {
                best = { storm: s, distanceKm: dist };
            }
        }
        return best;
    }, [location, stormDistancesKm, storms]);

    useEffect(() => {
        if (!selectedStorm) {
            setTranslatedAdvisory(null);
            return;
        }
        const cat = getCategoryMeta(selectedStorm.category, selectedStorm.windKts);
        const rawSummary = `${selectedStorm.name} (${selectedStorm.stormId}) is a ${cat.meaning} in the ${selectedStorm.basinInfo.region} basin with maximum sustained winds of ${formatWind(selectedStorm.windKts, weatherUnit)}.`;
        if (language === "en") {
            setTranslatedAdvisory(rawSummary);
            return;
        }
        let cancelled = false;
        translateText(rawSummary, language)
            .then((res) => {
                if (!cancelled) setTranslatedAdvisory(res.translated);
            })
            .catch(() => {
                if (!cancelled) setTranslatedAdvisory(rawSummary);
            });
        return () => {
            cancelled = true;
        };
    }, [language, selectedStorm, translateText, weatherUnit]);

    // Order all features bottom-up per Storm Tracker integration recommendation
    const orderedFeaturesForMap = useMemo(() => {
        const features = stormData?.features ?? [];
        return [...features]
            .filter((f) => visibleLayers[f.properties.feature_type] !== false)
            .sort(
                (a, b) =>
                    FEATURE_LAYER_ORDER.indexOf(a.properties.feature_type) -
                    FEATURE_LAYER_ORDER.indexOf(b.properties.feature_type)
            );
    }, [stormData, visibleLayers]);

    const toggleCustomFeatureType = (ft: StormFeatureType) => {
        setSelectedFeatureTypes((prev) =>
            prev.includes(ft) ? prev.filter((item) => item !== ft) : [...prev, ft]
        );
    };

    const toggleMapLayer = (ft: StormFeatureType) => {
        setVisibleLayers((prev) => ({ ...prev, [ft]: !prev[ft] }));
    };

    const handleCopyUrl = async () => {
        try {
            await navigator.clipboard.writeText(requestPreviewUrl);
            setCopiedUrl(true);
            setTimeout(() => setCopiedUrl(false), 1800);
        } catch {
            // Clipboard fallback not needed
        }
    };

    const handleSelectStorm = useCallback(
        (sid: string) => {
            setSelectedStormId(sid);
            const target = storms.find((s) => s.stormId === sid);
            if (target?.currentPosition) {
                setFocusTarget({
                    lat: target.currentPosition[1],
                    lon: target.currentPosition[0],
                    zoom: 5,
                    nonce: Date.now(),
                });
            }
        },
        [storms]
    );

    return (
        <div className="container max-w-7xl mx-auto px-4 space-y-8">
            {/* Header */}
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
                <div className="space-y-3">
                    <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border border-cyan-500/20">
                        <CloudLightning className="w-3.5 h-3.5" /> OpenWeather Storm Tracker v2.5 GeoJSON
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-extrabold font-heading text-gray-900 dark:text-white tracking-tight">
                        {t("Storm Tracker")} · <span className="text-gradient">{t("Weather & Storm Tracker")}</span>
                    </h1>
                    <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 max-w-2xl">
                        Live tropical cyclone GeoJSON visualization (consensus tracks, 34 kt wind radii, model uncertainty cones, and official NHC cones) with the full Storm Tracker API Integration Guide.
                    </p>
                </div>

                {/* Tab + Unit Switcher */}
                <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                        <button
                            type="button"
                            onClick={() => setWeatherUnit("nautical")}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                                weatherUnit === "nautical"
                                    ? "bg-primary-start text-white shadow-sm"
                                    : "text-gray-600 dark:text-gray-300"
                            }`}
                        >
                            kt / nm
                        </button>
                        <button
                            type="button"
                            onClick={() => setWeatherUnit("metric")}
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                                weatherUnit === "metric"
                                    ? "bg-primary-start text-white shadow-sm"
                                    : "text-gray-600 dark:text-gray-300"
                            }`}
                        >
                            km/h / km
                        </button>
                    </div>

                    <div className="inline-flex p-1 rounded-2xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10">
                        <button
                            type="button"
                            onClick={() => setActiveTab("tracker")}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                activeTab === "tracker"
                                    ? "bg-primary-start text-white shadow-sm"
                                    : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                            }`}
                        >
                            <Globe2 className="w-4 h-4" /> {t("Live / Demo Map")}
                        </button>
                        <button
                            type="button"
                            onClick={() => setActiveTab("guide")}
                            className={`flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                                activeTab === "guide"
                                    ? "bg-primary-start text-white shadow-sm"
                                    : "text-gray-700 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white"
                            }`}
                        >
                            <BookOpen className="w-4 h-4" /> {t("API Integration Guide")}
                        </button>
                    </div>
                </div>
            </div>

            {activeTab === "tracker" ? (
                <div className="space-y-6">
                    {/* Query Builder & Connection Bar */}
                    <GlassCard enableTilt={false} className="space-y-4">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <span
                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold border ${
                                        stormData?._meta?.sourceMode === "live"
                                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30"
                                            : "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                                    }`}
                                >
                                    <Radio className="w-3.5 h-3.5" />
                                    {stormData?._meta?.sourceMode === "live" ? "Live OpenWeather API" : "Sample Demo GeoJSON"}
                                </span>

                                <span className="text-xs text-gray-600 dark:text-gray-300 font-mono">
                                    active_storms: <strong>{stormData?.metadata?.active_storms ?? 0}</strong> · mode:{" "}
                                    <strong>{stormData?.metadata?.mode ?? "consensus"}</strong>
                                </span>

                                <span className="text-xs text-gray-500 dark:text-gray-400">
                                    · {snapshotStatus}
                                </span>
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                                <select
                                    aria-label="Polling interval"
                                    value={pollMinutes}
                                    onChange={(e) => setPollMinutes(Number(e.target.value) as 0 | 30 | 60)}
                                    className="px-3 py-2 rounded-xl text-xs font-semibold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200"
                                >
                                    <option value={30}>Poll every 30 min (Recommended)</option>
                                    <option value={60}>Poll every 60 min</option>
                                    <option value={0}>Manual polling</option>
                                </select>

                                <Button3D
                                    type="button"
                                    variant="outline"
                                    onClick={fetchStorms}
                                    disabled={loading}
                                    className="px-4 py-2 text-xs sm:text-xs rounded-xl"
                                >
                                    <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
                                    {loading ? "Refreshing..." : "Refresh Snapshot"}
                                </Button3D>
                            </div>
                        </div>

                        {/* Request Mode + Optional API Key */}
                        <div className="grid md:grid-cols-12 gap-3 pt-2 border-t border-black/5 dark:border-white/10">
                            <div className="md:col-span-5 flex flex-wrap gap-1.5">
                                {(
                                    [
                                        { id: "default", label: "Default Consensus" },
                                        { id: "custom", label: "Custom feature_types" },
                                        { id: "all", label: "All (+per_model_tracks)" },
                                        { id: "single_model", label: "Single Model (?model=)" },
                                    ] as const
                                ).map((m) => (
                                    <button
                                        key={m.id}
                                        type="button"
                                        onClick={() => setQueryMode(m.id)}
                                        className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                                            queryMode === m.id
                                                ? "bg-primary-start text-white border-primary-start"
                                                : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300"
                                        }`}
                                    >
                                        {m.label}
                                    </button>
                                ))}
                            </div>

                            <div className="md:col-span-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                <div className="relative flex-1">
                                    <KeyRound className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                                    <input
                                        type="password"
                                        value={apiKeyInput}
                                        onChange={(e) => setApiKeyInput(e.target.value)}
                                        placeholder="Optional OpenWeather appid (or set OPENWEATHER_API_KEY)"
                                        className="w-full pl-9 pr-3 py-2 rounded-xl text-xs bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-900 dark:text-white placeholder:text-gray-400"
                                    />
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setUseDemoMode((prev) => !prev)}
                                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-colors shrink-0 ${
                                        useDemoMode
                                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                                            : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-300"
                                    }`}
                                >
                                    {useDemoMode ? "Demo Forced ON" : "Auto (Live if Key)"}
                                </button>
                            </div>
                        </div>

                        {queryMode === "custom" && (
                            <div className="flex flex-wrap items-center gap-2 pt-2">
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                    feature_types:
                                </span>
                                {DEFAULT_PRODUCT_FEATURES.map((ft) => {
                                    const active = selectedFeatureTypes.includes(ft);
                                    return (
                                        <button
                                            key={ft}
                                            type="button"
                                            onClick={() => toggleCustomFeatureType(ft)}
                                            className={`px-2.5 py-1 rounded-lg text-xs font-mono border transition-colors ${
                                                active
                                                    ? "bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/40"
                                                    : "bg-black/5 dark:bg-white/5 text-gray-500 border-black/10 dark:border-white/10"
                                            }`}
                                        >
                                            {ft}
                                        </button>
                                    );
                                })}
                            </div>
                        )}

                        {queryMode === "single_model" && (
                            <div className="flex flex-wrap items-center gap-2 pt-2">
                                <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                                    Single model (raw track only, not consensus):
                                </span>
                                {AVAILABLE_MODELS.map((model) => (
                                    <button
                                        key={model}
                                        type="button"
                                        onClick={() => setSelectedModel(model)}
                                        className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border transition-colors ${
                                            selectedModel === model
                                                ? "bg-primary-start text-white border-primary-start"
                                                : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 border-black/10 dark:border-white/10"
                                        }`}
                                    >
                                        {model}
                                    </button>
                                ))}
                            </div>
                        )}

                        {/* Generated Endpoint URL Preview */}
                        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-950/90 text-cyan-300 font-mono text-xs overflow-x-auto">
                            <span className="truncate">GET {requestPreviewUrl}</span>
                            <button
                                type="button"
                                onClick={handleCopyUrl}
                                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white shrink-0"
                            >
                                {copiedUrl ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                                <span>{copiedUrl ? "Copied" : "Copy"}</span>
                            </button>
                        </div>

                        {errorMsg && (
                            <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-600 dark:text-red-300 flex items-center justify-between gap-3">
                                <span>{errorMsg}</span>
                                <button
                                    type="button"
                                    onClick={() => setUseDemoMode(true)}
                                    className="px-3 py-1 rounded-lg bg-red-500 text-white font-semibold shrink-0"
                                >
                                    Switch to Demo GeoJSON
                                </button>
                            </div>
                        )}
                    </GlassCard>

                    {/* Location Tracking, Local Weather & Browser Permissions Bar */}
                    <GlassCard enableTilt={false} className="p-4 sm:p-5">
                        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                            <div className="flex flex-wrap items-center gap-3">
                                <div className="p-2.5 rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                                    <Navigation className="w-4 h-4" />
                                </div>
                                <div className="space-y-0.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                            {t("Location Tracking")}
                                        </span>
                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200">
                                            Geo: {permissions.geolocation}
                                        </span>
                                        <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-200">
                                            Alerts: {permissions.notifications}
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm font-semibold text-gray-900 dark:text-white">
                                        {location
                                            ? `${location.latitude.toFixed(3)}°, ${location.longitude.toFixed(3)}° (±${location.accuracy}m)`
                                            : "Grant location permission to plot your position, local weather & storm distance"}
                                    </p>
                                    {localWeather && (
                                        <p className="text-xs text-gray-600 dark:text-gray-300">
                                            Local Weather ({localWeather.locationName}): {localWeather.tempC !== null ? `${localWeather.tempC}°C` : "—"} · {localWeather.condition} · Wind {formatWind(localWeather.windKts, weatherUnit)}
                                        </p>
                                    )}
                                    {nearestStorm && (
                                        <p className="text-xs text-cyan-700 dark:text-cyan-300 font-semibold">
                                            Nearest cyclone: {nearestStorm.storm.name} ({nearestStorm.storm.stormId}) — {formatDistance(nearestStorm.distanceKm, weatherUnit)} away
                                        </p>
                                    )}
                                    {locationError && (
                                        <p className="text-xs text-red-600 dark:text-red-400">{locationError}</p>
                                    )}
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={requestCurrentLocation}
                                    disabled={locationLoading}
                                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 disabled:opacity-60 inline-flex items-center gap-1.5"
                                >
                                    <MapPin className="w-3.5 h-3.5" />
                                    <span>{locationLoading ? "Locating..." : t("Track My Location")}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={isWatchingLocation ? stopWatchingLocation : startWatchingLocation}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-colors ${
                                        isWatchingLocation
                                            ? "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30"
                                            : "bg-black/5 dark:bg-white/5 border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-200"
                                    }`}
                                >
                                    {isWatchingLocation ? t("Stop Tracking") : "Watch Live"}
                                </button>
                                <button
                                    type="button"
                                    onClick={requestNotificationPermission}
                                    className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-700 dark:text-gray-200 hover:border-primary-start/40 inline-flex items-center gap-1.5"
                                >
                                    <Bell className="w-3.5 h-3.5 text-amber-500" />
                                    <span>{permissions.notifications === "granted" ? "Alerts Enabled" : "Enable Alerts"}</span>
                                </button>
                            </div>
                        </div>
                    </GlassCard>

                    {/* Map + Storm List Grid */}
                    <div className="grid lg:grid-cols-12 gap-6">
                        {/* Interactive Leaflet Map API */}
                        <div className="lg:col-span-8">
                            <GlassCard enableTilt={false} className="p-4 sm:p-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {MAP_VIEWPORT_PRESETS.map((vp) => (
                                            <button
                                                key={vp.id}
                                                type="button"
                                                onClick={() => setViewportId(vp.id)}
                                                className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-colors ${
                                                    viewportId === vp.id
                                                        ? "bg-primary-start text-white"
                                                        : "bg-black/5 dark:bg-white/5 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/10"
                                                }`}
                                            >
                                                {vp.label}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap items-center gap-2">
                                        <select
                                            aria-label="Basemap tile style"
                                            value={basemapStyle}
                                            onChange={(e) => setBasemapStyle(e.target.value as BasemapStyle)}
                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200"
                                        >
                                            <option value="auto">CARTO Map (Auto Theme)</option>
                                            <option value="osm">OpenStreetMap</option>
                                            <option value="satellite">Esri Satellite</option>
                                        </select>

                                        <select
                                            aria-label="OpenWeather tile overlay"
                                            value={weatherOverlay}
                                            onChange={(e) => setWeatherOverlay(e.target.value as WeatherTileOverlay)}
                                            className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200"
                                        >
                                            <option value="none">Weather Tiles: Off</option>
                                            <option value="wind_new">Wind Overlay (API key)</option>
                                            <option value="clouds_new">Clouds Overlay (API key)</option>
                                            <option value="precipitation_new">Precipitation (API key)</option>
                                            <option value="pressure_new">Pressure (API key)</option>
                                        </select>

                                        {location && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    setFocusTarget({
                                                        lat: location.latitude,
                                                        lon: location.longitude,
                                                        zoom: 7,
                                                        nonce: Date.now(),
                                                    })
                                                }
                                                className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-600 text-white hover:bg-emerald-500 inline-flex items-center gap-1"
                                            >
                                                <Navigation className="w-3 h-3" />
                                                <span>Fly to Me</span>
                                            </button>
                                        )}
                                    </div>
                                </div>

                                <DynamicStormLeafletMap
                                    features={orderedFeaturesForMap}
                                    selectedStormId={selectedStorm?.stormId ?? null}
                                    onSelectStorm={handleSelectStorm}
                                    weatherUnit={weatherUnit}
                                    location={location}
                                    viewportPresetId={viewportId}
                                    focusTarget={focusTarget}
                                    basemapStyle={basemapStyle}
                                    weatherOverlay={weatherOverlay}
                                    apiKeyInput={apiKeyInput}
                                    isDark={isDark}
                                />

                                {/* Layer Toggles */}
                                <div className="space-y-2">
                                    <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                                        <Layers className="w-3.5 h-3.5" /> Bottom-Up Map Layers
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {(
                                            [
                                                { key: "forecast_cone", label: "NHC Forecast Cone" },
                                                { key: "uncertainty_cone", label: "Uncertainty Cone" },
                                                { key: "wind_radii", label: "Wind Radii (≥34 kt)" },
                                                { key: "consensus_track", label: "Consensus Track" },
                                                { key: "consensus_point", label: "Forecast Points" },
                                                { key: "current_position", label: "Current Position" },
                                                { key: "per_model_tracks", label: "Per-Model Tracks" },
                                            ] as const
                                        ).map((layer) => {
                                            const active = visibleLayers[layer.key];
                                            return (
                                                <button
                                                    key={layer.key}
                                                    type="button"
                                                    onClick={() => toggleMapLayer(layer.key)}
                                                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border transition-colors ${
                                                        active
                                                            ? "bg-primary-start/10 text-primary-start dark:text-accent border-primary-start/30"
                                                            : "bg-black/5 dark:bg-white/5 text-gray-500 border-black/10 dark:border-white/10"
                                                    }`}
                                                >
                                                    {active ? <Eye className="w-3 h-3" /> : <EyeOff className="w-3 h-3" />}
                                                    <span>{layer.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Saffir-Simpson Color Legend */}
                                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-black/5 dark:border-white/10 text-[11px]">
                                    <span className="font-semibold text-gray-500 dark:text-gray-400">
                                        Saffir–Simpson:
                                    </span>
                                    {SAFFIR_SIMPSON_SCALE.map((cat) => (
                                        <span key={cat.category} className="inline-flex items-center gap-1 text-gray-700 dark:text-gray-300">
                                            <span
                                                className="w-2.5 h-2.5 rounded-full inline-block"
                                                style={{ backgroundColor: cat.color }}
                                            />
                                            {cat.shortLabel}
                                        </span>
                                    ))}
                                </div>
                            </GlassCard>
                        </div>

                        {/* Active Storms Sidebar */}
                        <div className="lg:col-span-4 space-y-4">
                            <GlassCard enableTilt={false} className="space-y-4">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-base font-bold font-heading text-gray-900 dark:text-white flex items-center gap-2">
                                        <Activity className="w-4 h-4 text-primary-start" />
                                        {t("Active Cyclones")} ({storms.length})
                                    </h2>
                                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                                        Retained ≤ 3 days
                                    </span>
                                </div>

                                {storms.length === 0 ? (
                                    <p className="text-sm text-gray-500 dark:text-gray-400 py-6 text-center">
                                        No active storms returned in this snapshot. Switch to Demo GeoJSON to preview sample storms.
                                    </p>
                                ) : (
                                    <div className="space-y-2.5">
                                        {storms.map((storm) => {
                                            const cat = getCategoryMeta(storm.category, storm.windKts);
                                            const isSelected = selectedStorm?.stormId === storm.stormId;
                                            return (
                                                <button
                                                    key={storm.stormId}
                                                    type="button"
                                                    onClick={() => handleSelectStorm(storm.stormId)}
                                                    className={`w-full text-left p-3.5 rounded-2xl border transition-all ${
                                                        isSelected
                                                            ? "bg-primary-start/10 border-primary-start shadow-sm"
                                                            : "bg-black/5 dark:bg-white/5 border-black/5 dark:border-white/10 hover:border-primary-start/40"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-2 mb-1.5">
                                                        <div className="flex items-center gap-2">
                                                            <span
                                                                className="w-2.5 h-2.5 rounded-full shrink-0"
                                                                style={{ backgroundColor: cat.color }}
                                                            />
                                                            <span className="font-bold text-sm text-gray-900 dark:text-white">
                                                                {storm.name}
                                                            </span>
                                                            <span className="text-xs font-mono text-gray-500 dark:text-gray-400">
                                                                {storm.stormId}
                                                            </span>
                                                        </div>
                                                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold border ${cat.badgeClass}`}>
                                                            {cat.shortLabel}
                                                        </span>
                                                    </div>

                                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600 dark:text-gray-300">
                                                        <span>
                                                            {storm.basin} · {storm.basinInfo.region} ({storm.basinInfo.localName})
                                                        </span>
                                                        <span className="font-semibold">
                                                            {formatWind(storm.windKts, weatherUnit)}
                                                        </span>
                                                    </div>
                                                    {stormDistancesKm.has(storm.stormId) && (
                                                        <div className="mt-1 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                                                            Distance from you: {formatDistance(stormDistancesKm.get(storm.stormId)!, weatherUnit)}
                                                        </div>
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </GlassCard>

                            {/* Selected Storm Telemetry */}
                            {selectedStorm && (
                                <GlassCard enableTilt={false} className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <p className="text-[11px] uppercase tracking-wider font-semibold text-gray-500 dark:text-gray-400">
                                                Storm Telemetry
                                            </p>
                                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                                {selectedStorm.name}{" "}
                                                <span className="text-xs font-mono text-gray-500">
                                                    ({selectedStorm.stormId})
                                                </span>
                                            </h3>
                                        </div>
                                        {selectedStorm.currentPosition && (
                                            <span className="inline-flex items-center gap-1 text-xs font-mono text-gray-600 dark:text-gray-300 bg-black/5 dark:bg-white/5 px-2.5 py-1 rounded-lg">
                                                <MapPin className="w-3.5 h-3.5 text-primary-start" />
                                                {selectedStorm.currentPosition[1].toFixed(1)}°,{" "}
                                                {selectedStorm.currentPosition[0].toFixed(1)}°
                                            </span>
                                        )}
                                    </div>

                                    {translatedAdvisory && (
                                        <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-xs text-gray-800 dark:text-gray-200 space-y-1">
                                            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider text-purple-600 dark:text-purple-300">
                                                <Languages className="w-3.5 h-3.5" />
                                                <span>Advisory Summary ({language.toUpperCase()})</span>
                                            </div>
                                            <p>{translatedAdvisory}</p>
                                        </div>
                                    )}

                                    {/* 34 kt Wind Radii Quadrants */}
                                    <div>
                                        <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                                            <Compass className="w-3.5 h-3.5" /> 34 kt Wind Radii Quadrants
                                        </p>
                                        <div className="grid grid-cols-2 gap-2 text-xs">
                                            {(
                                                [
                                                    ["NE", selectedStorm.radiiNm.ne],
                                                    ["SE", selectedStorm.radiiNm.se],
                                                    ["SW", selectedStorm.radiiNm.sw],
                                                    ["NW", selectedStorm.radiiNm.nw],
                                                ] as const
                                            ).map(([quad, val]) => (
                                                <div
                                                    key={quad}
                                                    className="flex items-center justify-between px-3 py-2 rounded-xl bg-black/5 dark:bg-white/5"
                                                >
                                                    <span className="font-mono font-bold text-gray-500 dark:text-gray-400">
                                                        {quad}
                                                    </span>
                                                    <span className="font-semibold text-gray-900 dark:text-white">
                                                        {formatRadius(val, weatherUnit)}
                                                    </span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* NHC Cone Note */}
                                    <div className="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-xs text-cyan-800 dark:text-cyan-200 flex items-start gap-2">
                                        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" />
                                        <span>
                                            {selectedStorm.hasNhcCone
                                                ? "Official NHC forecast cone included (source: \"nhc\"). Shown separately from OpenWeather uncertainty cone."
                                                : `Basin ${selectedStorm.basin} (${selectedStorm.basinInfo.region}) has no official NHC cone; OpenWeather uncertainty_cone shows multi-model spread.`}
                                        </span>
                                    </div>

                                    {/* Forecast Timeline */}
                                    {selectedStorm.forecastPoints.length > 0 && (
                                        <div>
                                            <p className="text-xs font-semibold text-gray-500 dark:text-gray-400 mb-2 flex items-center gap-1.5">
                                                <Wind className="w-3.5 h-3.5" /> Forecast Points (tau_h)
                                            </p>
                                            <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                                                {selectedStorm.forecastPoints.map((pt, i) => {
                                                    const cat = getCategoryMeta(
                                                        typeof pt.properties.category === "number"
                                                            ? pt.properties.category
                                                            : null,
                                                        typeof pt.properties.wind_kts === "number"
                                                            ? pt.properties.wind_kts
                                                            : null
                                                    );
                                                    return (
                                                        <div
                                                            key={i}
                                                            className="flex items-center justify-between text-xs px-3 py-1.5 rounded-lg bg-black/5 dark:bg-white/5"
                                                        >
                                                            <span className="font-mono font-bold text-gray-700 dark:text-gray-200">
                                                                +{pt.properties.tau_h ?? 0}h
                                                            </span>
                                                            <span className="text-gray-600 dark:text-gray-300">
                                                                {formatWind(
                                                                    typeof pt.properties.wind_kts === "number"
                                                                        ? pt.properties.wind_kts
                                                                        : null,
                                                                    weatherUnit
                                                                )}
                                                            </span>
                                                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${cat.badgeClass}`}>
                                                                {cat.shortLabel}
                                                            </span>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>
                                    )}
                                </GlassCard>
                            )}
                        </div>
                    </div>
                </div>
            ) : (
                /* Full Storm Tracker API Integration Guide */
                <div className="space-y-6">
                    <GlassCard enableTilt={false} className="space-y-4">
                        <h2 className="text-2xl font-bold font-heading text-gray-900 dark:text-white">
                            What Storm Tracker gives you
                        </h2>
                        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
                            Storm Tracker is an OpenWeather API that returns everything you need to draw active tropical cyclones (hurricanes, typhoons, tropical storms) on a map in a single GeoJSON response. One request gives you the current center position, 34 kt (~63 km/h) strong-wind zone, OpenWeather consensus track up to 10 days ahead (10+ models including ECMWF, GFS, UK Met Office, NOAA hurricane models), a model-spread uncertainty cone, and the official NHC forecast cone for Atlantic and Pacific storms.
                        </p>
                        <div className="overflow-x-auto">
                            <table className="w-full text-left text-xs sm:text-sm border-collapse">
                                <thead>
                                    <tr className="border-b border-black/10 dark:border-white/10 text-gray-500 dark:text-gray-400">
                                        <th className="py-2 pr-4">Basin code</th>
                                        <th className="py-2 pr-4">Region</th>
                                        <th className="py-2">Local name</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {Object.values(BASIN_INFO).map((b) => (
                                        <tr key={b.code} className="border-b border-black/5 dark:border-white/5">
                                            <td className="py-2 pr-4 font-mono font-bold text-primary-start dark:text-accent">{b.code}</td>
                                            <td className="py-2 pr-4">{b.region}</td>
                                            <td className="py-2 capitalize">{b.localName}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">
                            A storm stays in the response while its last observed position is no older than 3 days (e.g. <code className="font-mono">al052024</code> — 5th Atlantic storm of 2024). Based on forecast models and official advisories only (no radar or satellite imagery).
                        </p>
                    </GlassCard>

                    <div className="grid md:grid-cols-2 gap-6">
                        <GlassCard enableTilt={false} className="space-y-4">
                            <h3 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
                                How to get the data & polling
                            </h3>
                            <pre className="p-3 rounded-xl bg-slate-950 text-cyan-300 text-xs font-mono overflow-x-auto">
{`GET https://api.openweathermap.org/data/2.5/storms/geojson?appid={API key}
GET https://api.openweathermap.org/data/2.5/storms/geojson?appid={API key}&feature_types=current_position,consensus_track,uncertainty_cone,forecast_cone`}
                            </pre>
                            <ul className="space-y-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 list-disc pl-5">
                                <li><code className="font-mono">appid=&#123;API key&#125;</code> — Consensus track, cones, current position and wind zone for all storms.</li>
                                <li><code className="font-mono">&amp;feature_types=a,b,c</code> — Only listed layers (lightweight map layers, mobile).</li>
                                <li><code className="font-mono">&amp;feature_types=all</code> — Everything, including <code className="font-mono">per_model_tracks</code>.</li>
                                <li><code className="font-mono">&amp;model=ECMWF</code> (or <code className="font-mono">AVNX</code>, <code className="font-mono">UKM</code>, <code className="font-mono">HWRF</code>) — Single-model raw track only.</li>
                                <li>Forecasts update every 6–12 hours; snapshot rebuilds hourly. Poll every <strong>30–60 minutes</strong> and compare <code className="font-mono">metadata.generated_at</code>.</li>
                            </ul>
                        </GlassCard>

                        <GlassCard enableTilt={false} className="space-y-4">
                            <h3 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
                                Response shape & Two cones
                            </h3>
                            <pre className="p-3 rounded-xl bg-slate-950 text-emerald-300 text-xs font-mono overflow-x-auto">
{JSON.stringify(
    {
        type: "FeatureCollection",
        metadata: SAMPLE_STORMS_GEOJSON.metadata,
        features: ["..."],
    },
    null,
    2
)}
                            </pre>
                            <div className="space-y-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                                <p>
                                    <strong>uncertainty_cone</strong> — Computed by OpenWeather from forecast model spread around the consensus track.
                                </p>
                                <p>
                                    <strong>forecast_cone</strong> — Official NHC cone (<code className="font-mono">source: &quot;nhc&quot;</code>). Present only for AL, EP, and CP basins.
                                </p>
                            </div>
                        </GlassCard>
                    </div>

                    <div className="grid md:grid-cols-2 gap-6">
                        <GlassCard enableTilt={false} className="space-y-3">
                            <h3 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
                                Saffir–Simpson Category & Units
                            </h3>
                            <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs border-collapse">
                                    <thead>
                                        <tr className="border-b border-black/10 dark:border-white/10 text-gray-500">
                                            <th className="py-1.5 pr-3">Cat</th>
                                            <th className="py-1.5 pr-3">Wind (kt)</th>
                                            <th className="py-1.5">Meaning</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {SAFFIR_SIMPSON_SCALE.map((c) => (
                                            <tr key={c.category} className="border-b border-black/5 dark:border-white/5">
                                                <td className="py-1.5 pr-3 font-mono font-bold">{c.category}</td>
                                                <td className="py-1.5 pr-3">{c.windLabel}</td>
                                                <td className="py-1.5">{c.meaning}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                                1 Knot (kt) = 1.85 km/h = 0.51 m/s (64 kt = 119 km/h). 1 Nautical mile (nm) = 1.85 km (120 nm = 222 km).
                            </p>
                        </GlassCard>

                        <GlassCard enableTilt={false} className="space-y-3">
                            <h3 className="text-lg font-bold font-heading text-gray-900 dark:text-white">
                                Recommended Integration Steps
                            </h3>
                            <ol className="space-y-2 text-xs sm:text-sm text-gray-600 dark:text-gray-300 list-decimal pl-5">
                                <li>Call <code className="font-mono">/data/2.5/storms/geojson?appid=&#123;API key&#125;</code> with the <code className="font-mono">feature_types</code> your map needs.</li>
                                <li>Group features by storm ID (e.g. <code className="font-mono">al052024</code>).</li>
                                <li>Draw layers bottom-up: <code className="font-mono">forecast_cone</code>, <code className="font-mono">uncertainty_cone</code>, <code className="font-mono">wind_radii</code>, <code className="font-mono">consensus_track</code>, <code className="font-mono">consensus_point</code>, <code className="font-mono">current_position</code>.</li>
                                <li>Color by Saffir–Simpson category and label points with <code className="font-mono">tau_h</code> (0–240 h) and wind speed.</li>
                                <li>Refresh every 30–60 minutes and redraw when <code className="font-mono">metadata.generated_at</code> changes.</li>
                            </ol>
                        </GlassCard>
                    </div>
                </div>
            )}
        </div>
    );
};
