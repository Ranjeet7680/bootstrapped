"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { Button3D } from "@/components/ui/Button3D";
import { useSettings } from "@/context/SettingsContext";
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
    StormFeature,
    StormFeatureType,
    StormGeoJsonResponse,
} from "@/lib/storm-tracker";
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

interface ViewportBounds {
    id: string;
    label: string;
    minLon: number;
    maxLon: number;
    minLat: number;
    maxLat: number;
}

const VIEWPORTS: ViewportBounds[] = [
    { id: "global", label: "Global Basins", minLon: -180, maxLon: 180, minLat: -60, maxLat: 65 },
    { id: "al", label: "AL · Atlantic", minLon: -102, maxLon: -15, minLat: 5, maxLat: 52 },
    { id: "ep_cp", label: "EP/CP · E/C Pacific", minLon: -175, maxLon: -78, minLat: 2, maxLat: 45 },
    { id: "wp", label: "WP · W. Pacific", minLon: 100, maxLon: 175, minLat: 2, maxLat: 48 },
    { id: "io_sh", label: "IO/SH · Indian & South", minLon: 32, maxLon: 175, minLat: -45, maxLat: 32 },
];

// Simplified continent outlines ([lon, lat]) for clear geographic orientation without external map tiles
const CONTINENT_POLYGONS: [number, number][][] = [
    // North America
    [
        [-168, 65], [-162, 55], [-135, 57], [-125, 48], [-124, 40], [-117, 32],
        [-110, 23], [-105, 19], [-92, 15], [-84, 10], [-78, 9], [-83, 15],
        [-88, 21], [-97, 22], [-97, 28], [-90, 30], [-82, 29], [-80, 25],
        [-81, 31], [-75, 36], [-70, 42], [-64, 46], [-55, 52], [-66, 61],
        [-82, 62], [-95, 68], [-135, 69], [-168, 65],
    ],
    // South America
    [
        [-78, 9], [-72, 11], [-61, 10], [-50, 1], [-35, -6], [-39, -15],
        [-43, -23], [-53, -34], [-64, -42], [-68, -54], [-74, -52], [-73, -40],
        [-71, -30], [-70, -18], [-81, -5], [-78, 9],
    ],
    // Europe
    [
        [-9, 36], [-9, 43], [-2, 44], [-5, 48], [2, 51], [8, 54], [6, 61],
        [18, 69], [32, 70], [44, 66], [42, 43], [28, 41], [23, 37], [16, 38],
        [12, 44], [5, 43], [0, 39], [-9, 36],
    ],
    // Africa
    [
        [-17, 15], [-12, 28], [-5, 36], [10, 37], [25, 32], [33, 31], [43, 12],
        [51, 12], [41, -2], [40, -14], [33, -26], [20, -35], [14, -22], [11, -6],
        [8, 4], [-8, 5], [-17, 15],
    ],
    // Asia
    [
        [33, 31], [36, 37], [42, 43], [55, 46], [68, 55], [75, 68], [105, 74],
        [140, 72], [172, 65], [162, 55], [142, 52], [132, 43], [128, 35],
        [122, 38], [121, 31], [115, 22], [108, 16], [104, 2], [98, 8],
        [91, 22], [80, 13], [77, 8], [72, 20], [66, 25], [56, 26], [48, 29],
        [43, 13], [35, 28], [33, 31],
    ],
    // Japan / Philippines / Maritime SE Asia islands (simplified)
    [[130, 31], [136, 34], [141, 38], [145, 44], [140, 42], [135, 36], [130, 31]],
    [[120, 18], [123, 14], [126, 7], [122, 6], [119, 13], [120, 18]],
    // Australia
    [
        [114, -22], [122, -16], [131, -12], [137, -15], [142, -11], [146, -18],
        [153, -27], [150, -37], [141, -38], [132, -32], [122, -34], [115, -34],
        [114, -22],
    ],
];

const MODEL_COLORS: Record<string, string> = {
    ECMWF: "#06b6d4",
    AVNX: "#f59e0b",
    UKM: "#10b981",
    HWRF: "#ec4899",
};

const SVG_WIDTH = 960;
const SVG_HEIGHT = 480;

function projectCoord([lon, lat]: [number, number], vp: ViewportBounds): [number, number] {
    const x = ((lon - vp.minLon) / (vp.maxLon - vp.minLon)) * SVG_WIDTH;
    const y = ((vp.maxLat - lat) / (vp.maxLat - vp.minLat)) * SVG_HEIGHT;
    return [x, y];
}

function ringToSvgPath(ring: [number, number][], vp: ViewportBounds): string {
    if (ring.length === 0) return "";
    return (
        ring
            .map((coord, idx) => {
                const [x, y] = projectCoord(coord, vp);
                return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
            })
            .join(" ") + " Z"
    );
}

function lineToSvgPath(coords: [number, number][], vp: ViewportBounds): string {
    if (coords.length === 0) return "";
    return coords
        .map((coord, idx) => {
            const [x, y] = projectCoord(coord, vp);
            return `${idx === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
        })
        .join(" ");
}

export const StormTrackerDashboard = () => {
    const {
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

    const activeViewport = useMemo(
        () => VIEWPORTS.find((v) => v.id === viewportId) ?? VIEWPORTS[0],
        [viewportId]
    );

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

    const renderMapFeature = (feature: StormFeature, idx: number) => {
        const ft = feature.properties.feature_type;
        const sid = String(feature.properties.storm_id || feature.properties.id || "").toLowerCase();
        const isSelected = selectedStorm?.stormId === sid;
        const catMeta = getCategoryMeta(
            typeof feature.properties.category === "number" ? feature.properties.category : null,
            typeof feature.properties.wind_kts === "number" ? feature.properties.wind_kts : null
        );

        if (ft === "forecast_cone" && feature.geometry.type === "Polygon") {
            const path = feature.geometry.coordinates.map((ring) => ringToSvgPath(ring, activeViewport)).join(" ");
            return (
                <path
                    key={`fc-${idx}`}
                    d={path}
                    fill="rgba(14, 165, 233, 0.14)"
                    stroke="#0284c7"
                    strokeWidth={isSelected ? 1.8 : 1.1}
                    strokeDasharray="5 3"
                />
            );
        }

        if (ft === "uncertainty_cone" && feature.geometry.type === "Polygon") {
            const path = feature.geometry.coordinates.map((ring) => ringToSvgPath(ring, activeViewport)).join(" ");
            return (
                <path
                    key={`uc-${idx}`}
                    d={path}
                    fill="rgba(139, 92, 246, 0.18)"
                    stroke="#8b5cf6"
                    strokeWidth={isSelected ? 1.5 : 0.9}
                />
            );
        }

        if ((ft === "wind_radii" || ft === "forecast_wind_radii") && feature.geometry.type === "Polygon") {
            const path = feature.geometry.coordinates.map((ring) => ringToSvgPath(ring, activeViewport)).join(" ");
            return (
                <path
                    key={`wr-${idx}`}
                    d={path}
                    fill={catMeta.color}
                    fillOpacity={0.22}
                    stroke={catMeta.color}
                    strokeOpacity={0.75}
                    strokeWidth={1.2}
                />
            );
        }

        if (ft === "per_model_tracks" && feature.geometry.type === "LineString") {
            const modelName = String(feature.properties.model || "MODEL").toUpperCase();
            const color = MODEL_COLORS[modelName] ?? "#94a3b8";
            return (
                <path
                    key={`pm-${idx}`}
                    d={lineToSvgPath(feature.geometry.coordinates, activeViewport)}
                    fill="none"
                    stroke={color}
                    strokeWidth={1.3}
                    strokeOpacity={0.75}
                    strokeDasharray="3 2"
                />
            );
        }

        if ((ft === "consensus_track" || ft === "forecast_track") && feature.geometry.type === "LineString") {
            return (
                <path
                    key={`ct-${idx}`}
                    d={lineToSvgPath(feature.geometry.coordinates, activeViewport)}
                    fill="none"
                    stroke={catMeta.color}
                    strokeWidth={isSelected ? 3 : 2.1}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            );
        }

        if ((ft === "consensus_point" || ft === "forecast_point") && feature.geometry.type === "Point") {
            const [x, y] = projectCoord(feature.geometry.coordinates, activeViewport);
            const tau = feature.properties.tau_h;
            const wind = feature.properties.wind_kts;
            return (
                <g key={`cp-${idx}`} className="cursor-pointer" onClick={() => setSelectedStormId(sid)}>
                    <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 4.2 : 3.2}
                        fill={catMeta.color}
                        stroke="#ffffff"
                        strokeWidth={1.2}
                    />
                    {isSelected && typeof tau === "number" && (
                        <text
                            x={x + 6}
                            y={y - 5}
                            fontSize={9}
                            fontWeight={700}
                            className="fill-slate-800 dark:fill-slate-100 pointer-events-none select-none"
                        >
                            +{tau}h{typeof wind === "number" ? ` · ${formatWind(wind, weatherUnit).split(" ")[0]}${weatherUnit === "metric" ? "km/h" : "kt"}` : ""}
                        </text>
                    )}
                </g>
            );
        }

        if (ft === "current_position" && feature.geometry.type === "Point") {
            const [x, y] = projectCoord(feature.geometry.coordinates, activeViewport);
            const name = String(feature.properties.name || sid.toUpperCase());
            return (
                <g key={`pos-${idx}`} className="cursor-pointer" onClick={() => setSelectedStormId(sid)}>
                    <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 12 : 9}
                        fill={catMeta.color}
                        fillOpacity={0.22}
                    />
                    <circle
                        cx={x}
                        cy={y}
                        r={isSelected ? 6.5 : 5.2}
                        fill={catMeta.color}
                        stroke="#ffffff"
                        strokeWidth={2}
                    />
                    <text
                        x={x + 10}
                        y={y + 4}
                        fontSize={11}
                        fontWeight={800}
                        className="fill-slate-900 dark:fill-white pointer-events-none select-none"
                    >
                        {name} ({catMeta.shortLabel})
                    </text>
                </g>
            );
        }

        return null;
    };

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
                        {/* SVG GeoJSON Map */}
                        <div className="lg:col-span-8">
                            <GlassCard enableTilt={false} className="p-4 sm:p-5 space-y-4">
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {VIEWPORTS.map((vp) => (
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
                                </div>

                                <div className="relative rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 bg-sky-50/90 dark:bg-slate-950">
                                    <svg
                                        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                                        className="w-full h-auto block"
                                        role="img"
                                        aria-label="Tropical Cyclone GeoJSON Map"
                                    >
                                        {/* Graticule grid */}
                                        {[-120, -60, 0, 60, 120].map((lon) => {
                                            if (lon < activeViewport.minLon || lon > activeViewport.maxLon) return null;
                                            const [x] = projectCoord([lon, 0], activeViewport);
                                            return (
                                                <line
                                                    key={`lon-${lon}`}
                                                    x1={x}
                                                    y1={0}
                                                    x2={x}
                                                    y2={SVG_HEIGHT}
                                                    stroke="currentColor"
                                                    className="text-slate-300/60 dark:text-slate-800"
                                                    strokeWidth={0.7}
                                                    strokeDasharray="3 3"
                                                />
                                            );
                                        })}
                                        {[-30, 0, 30].map((lat) => {
                                            if (lat < activeViewport.minLat || lat > activeViewport.maxLat) return null;
                                            const [, y] = projectCoord([0, lat], activeViewport);
                                            return (
                                                <line
                                                    key={`lat-${lat}`}
                                                    x1={0}
                                                    y1={y}
                                                    x2={SVG_WIDTH}
                                                    y2={y}
                                                    stroke="currentColor"
                                                    className={
                                                        lat === 0
                                                            ? "text-cyan-500/40 dark:text-cyan-700/60"
                                                            : "text-slate-300/60 dark:text-slate-800"
                                                    }
                                                    strokeWidth={lat === 0 ? 1 : 0.7}
                                                    strokeDasharray={lat === 0 ? undefined : "3 3"}
                                                />
                                            );
                                        })}

                                        {/* Continents */}
                                        {CONTINENT_POLYGONS.map((poly, idx) => (
                                            <path
                                                key={`land-${idx}`}
                                                d={ringToSvgPath(poly, activeViewport)}
                                                className="fill-slate-200/90 stroke-slate-300 dark:fill-slate-800/90 dark:stroke-slate-700"
                                                strokeWidth={1}
                                            />
                                        ))}

                                        {/* Basin Watermarks */}
                                        {(
                                            [
                                                { code: "AL", coord: [-55, 22] as [number, number] },
                                                { code: "EP", coord: [-118, 16] as [number, number] },
                                                { code: "CP", coord: [-155, 16] as [number, number] },
                                                { code: "WP", coord: [142, 18] as [number, number] },
                                                { code: "IO", coord: [76, 12] as [number, number] },
                                                { code: "SH", coord: [95, -20] as [number, number] },
                                            ] as const
                                        ).map(({ code, coord }) => {
                                            if (
                                                coord[0] < activeViewport.minLon ||
                                                coord[0] > activeViewport.maxLon ||
                                                coord[1] < activeViewport.minLat ||
                                                coord[1] > activeViewport.maxLat
                                            ) {
                                                return null;
                                            }
                                            const [x, y] = projectCoord(coord, activeViewport);
                                            return (
                                                <text
                                                    key={code}
                                                    x={x}
                                                    y={y}
                                                    textAnchor="middle"
                                                    fontSize={12}
                                                    fontWeight={700}
                                                    className="fill-slate-400/40 dark:fill-slate-600/40 select-none pointer-events-none"
                                                >
                                                    {code}
                                                </text>
                                            );
                                        })}

                                        {/* GeoJSON Storm Layers (Bottom-Up Order) */}
                                        {orderedFeaturesForMap.map((feature, idx) => renderMapFeature(feature, idx))}

                                        {/* User Tracked Location Marker */}
                                        {location &&
                                            location.longitude >= activeViewport.minLon &&
                                            location.longitude <= activeViewport.maxLon &&
                                            location.latitude >= activeViewport.minLat &&
                                            location.latitude <= activeViewport.maxLat &&
                                            (() => {
                                                const [ux, uy] = projectCoord(
                                                    [location.longitude, location.latitude],
                                                    activeViewport
                                                );
                                                return (
                                                    <g aria-label="Your tracked location">
                                                        <circle cx={ux} cy={uy} r={11} fill="#10b981" fillOpacity={0.22} />
                                                        <circle
                                                            cx={ux}
                                                            cy={uy}
                                                            r={5}
                                                            fill="#10b981"
                                                            stroke="#ffffff"
                                                            strokeWidth={2}
                                                        />
                                                        <text
                                                            x={ux + 8}
                                                            y={uy + 4}
                                                            fontSize={10}
                                                            fontWeight={800}
                                                            className="fill-emerald-700 dark:fill-emerald-300 select-none pointer-events-none"
                                                        >
                                                            You
                                                        </text>
                                                    </g>
                                                );
                                            })()}
                                    </svg>
                                </div>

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
                                                    onClick={() => setSelectedStormId(storm.stormId)}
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
