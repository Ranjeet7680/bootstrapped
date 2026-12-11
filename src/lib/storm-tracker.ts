export type BasinCode = "AL" | "EP" | "CP" | "WP" | "IO" | "SH";

export type StormFeatureType =
    | "current_position"
    | "wind_radii"
    | "consensus_track"
    | "consensus_point"
    | "uncertainty_cone"
    | "forecast_cone"
    | "per_model_tracks"
    | "forecast_track"
    | "forecast_point"
    | "forecast_wind_radii";

export type SaffirSimpsonCategory = -1 | 0 | 1 | 2 | 3 | 4 | 5;

export type WeatherUnit = "nautical" | "metric";

export interface BasinInfo {
    code: BasinCode;
    region: string;
    localName: string;
    hasNhcCone: boolean;
}

export const BASIN_INFO: Record<BasinCode, BasinInfo> = {
    AL: { code: "AL", region: "Atlantic", localName: "hurricane", hasNhcCone: true },
    EP: { code: "EP", region: "Eastern Pacific", localName: "hurricane", hasNhcCone: true },
    CP: { code: "CP", region: "Central Pacific", localName: "hurricane", hasNhcCone: true },
    WP: { code: "WP", region: "Western Pacific", localName: "typhoon", hasNhcCone: false },
    IO: { code: "IO", region: "Indian Ocean", localName: "cyclone", hasNhcCone: false },
    SH: { code: "SH", region: "Southern Hemisphere", localName: "cyclone", hasNhcCone: false },
};

export interface CategoryMeta {
    category: SaffirSimpsonCategory;
    windLabel: string;
    meaning: string;
    shortLabel: string;
    color: string;
    badgeClass: string;
}

export const SAFFIR_SIMPSON_SCALE: CategoryMeta[] = [
    {
        category: -1,
        windLabel: "unknown",
        meaning: "No wind data",
        shortLabel: "N/A",
        color: "#94a3b8",
        badgeClass: "bg-slate-500/15 text-slate-600 dark:text-slate-300 border-slate-500/30",
    },
    {
        category: 0,
        windLabel: "< 64 kt",
        meaning: "Tropical storm or depression",
        shortLabel: "TS / TD",
        color: "#0ea5e9",
        badgeClass: "bg-sky-500/15 text-sky-600 dark:text-sky-300 border-sky-500/30",
    },
    {
        category: 1,
        windLabel: "64–82 kt",
        meaning: "Hurricane, Category 1",
        shortLabel: "Cat 1",
        color: "#22c55e",
        badgeClass: "bg-emerald-500/15 text-emerald-600 dark:text-emerald-300 border-emerald-500/30",
    },
    {
        category: 2,
        windLabel: "83–95 kt",
        meaning: "Category 2",
        shortLabel: "Cat 2",
        color: "#eab308",
        badgeClass: "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
    },
    {
        category: 3,
        windLabel: "96–112 kt",
        meaning: "Major hurricane, Category 3",
        shortLabel: "Cat 3",
        color: "#f97316",
        badgeClass: "bg-orange-500/15 text-orange-600 dark:text-orange-300 border-orange-500/30",
    },
    {
        category: 4,
        windLabel: "113–136 kt",
        meaning: "Category 4",
        shortLabel: "Cat 4",
        color: "#ef4444",
        badgeClass: "bg-red-500/15 text-red-600 dark:text-red-300 border-red-500/30",
    },
    {
        category: 5,
        windLabel: "≥ 137 kt",
        meaning: "Category 5",
        shortLabel: "Cat 5",
        color: "#d946ef",
        badgeClass: "bg-fuchsia-500/15 text-fuchsia-600 dark:text-fuchsia-300 border-fuchsia-500/30",
    },
];

export const FEATURE_LAYER_ORDER: StormFeatureType[] = [
    "forecast_cone",
    "uncertainty_cone",
    "wind_radii",
    "forecast_wind_radii",
    "per_model_tracks",
    "consensus_track",
    "forecast_track",
    "consensus_point",
    "forecast_point",
    "current_position",
];

export const DEFAULT_PRODUCT_FEATURES: StormFeatureType[] = [
    "current_position",
    "wind_radii",
    "consensus_track",
    "consensus_point",
    "uncertainty_cone",
    "forecast_cone",
];

export const AVAILABLE_MODELS = ["ECMWF", "AVNX", "UKM", "HWRF"] as const;

export const FORECAST_HOURS = [0, 6, 12, 24, 36, 48, 72, 96, 120, 168, 240] as const;

export interface StormFeatureProperties {
    feature_type: StormFeatureType;
    storm_id?: string;
    id?: string;
    name?: string;
    basin?: BasinCode | string;
    tau_h?: number;
    wind_kts?: number;
    category?: number;
    radii_ne_nm?: number;
    radii_se_nm?: number;
    radii_sw_nm?: number;
    radii_nw_nm?: number;
    source?: string;
    model?: string;
    timestamp?: string;
    [key: string]: unknown;
}

export type GeoJsonGeometry =
    | { type: "Point"; coordinates: [number, number] }
    | { type: "LineString"; coordinates: [number, number][] }
    | { type: "Polygon"; coordinates: [number, number][][] }
    | { type: "MultiPolygon"; coordinates: [number, number][][][] };

export interface StormFeature {
    type: "Feature";
    geometry: GeoJsonGeometry;
    properties: StormFeatureProperties;
}

export interface StormMetadata {
    generated_at: string;
    sources: string[];
    active_storms: number;
    mode: "consensus" | "single_model" | string;
    model?: string;
}

export interface StormGeoJsonResponse {
    type: "FeatureCollection";
    metadata: StormMetadata;
    features: StormFeature[];
}

export interface GroupedStorm {
    stormId: string;
    name: string;
    basin: BasinCode;
    basinInfo: BasinInfo;
    category: SaffirSimpsonCategory;
    windKts: number | null;
    currentPosition: [number, number] | null;
    radiiNm: {
        ne: number | null;
        se: number | null;
        sw: number | null;
        nw: number | null;
    };
    hasNhcCone: boolean;
    forecastPoints: StormFeature[];
    features: StormFeature[];
}

export function getCategoryMeta(category?: number | null, windKts?: number | null): CategoryMeta {
    let resolved: SaffirSimpsonCategory = -1;
    if (typeof category === "number" && category >= -1 && category <= 5) {
        resolved = category as SaffirSimpsonCategory;
    } else if (typeof windKts === "number") {
        if (windKts >= 137) resolved = 5;
        else if (windKts >= 113) resolved = 4;
        else if (windKts >= 96) resolved = 3;
        else if (windKts >= 83) resolved = 2;
        else if (windKts >= 64) resolved = 1;
        else resolved = 0;
    }
    return SAFFIR_SIMPSON_SCALE.find((item) => item.category === resolved) ?? SAFFIR_SIMPSON_SCALE[0];
}

export function ktToKmh(kts: number): number {
    return Math.round(kts * 1.85);
}

export function ktToMs(kts: number): number {
    return Math.round(kts * 0.51 * 10) / 10;
}

export function nmToKm(nm: number): number {
    return Math.round(nm * 1.85);
}

export function kmToNm(km: number): number {
    return Math.round(km / 1.85);
}

/**
 * Great-circle Haversine distance in kilometers between two [lat, lon] pairs.
 */
export function haversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371;
    const toRad = (deg: number) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
}

export function formatDistance(km: number, unit: WeatherUnit): string {
    if (unit === "nautical") {
        return `${kmToNm(km).toLocaleString()} nm`;
    }
    return `${km.toLocaleString()} km`;
}

export function formatWind(kts: number | null | undefined, unit: WeatherUnit): string {
    if (kts == null) return "Unknown";
    if (unit === "metric") {
        return `${ktToKmh(kts)} km/h (${ktToMs(kts)} m/s)`;
    }
    return `${kts} kt (${ktToKmh(kts)} km/h)`;
}

export function formatRadius(nm: number | null | undefined, unit: WeatherUnit): string {
    if (nm == null) return "—";
    if (unit === "metric") {
        return `${nmToKm(nm)} km`;
    }
    return `${nm} nm`;
}

export function resolveStormId(props: StormFeatureProperties): string {
    return String(props.storm_id || props.id || "unknown").toLowerCase();
}

export function resolveBasin(basin?: string, stormId?: string): BasinCode {
    const upper = (basin || stormId?.slice(0, 2) || "AL").toUpperCase();
    if (upper in BASIN_INFO) return upper as BasinCode;
    return "AL";
}

export function groupStormFeatures(features: StormFeature[]): GroupedStorm[] {
    const map = new Map<string, StormFeature[]>();

    for (const feature of features) {
        const id = resolveStormId(feature.properties);
        const list = map.get(id) ?? [];
        list.push(feature);
        map.set(id, list);
    }

    const storms: GroupedStorm[] = [];

    for (const [stormId, stormFeatures] of map.entries()) {
        const currentFeat =
            stormFeatures.find((f) => f.properties.feature_type === "current_position") ??
            stormFeatures.find((f) => f.properties.feature_type === "forecast_point" && f.properties.tau_h === 0) ??
            stormFeatures[0];

        const props = currentFeat?.properties ?? ({} as StormFeatureProperties);
        const basin = resolveBasin(typeof props.basin === "string" ? props.basin : undefined, stormId);
        const basinInfo = BASIN_INFO[basin];

        const windFeat =
            stormFeatures.find((f) => f.properties.feature_type === "wind_radii") ??
            stormFeatures.find((f) => f.properties.feature_type === "forecast_wind_radii") ??
            currentFeat;

        const wProps = windFeat?.properties ?? props;

        const windKts = typeof props.wind_kts === "number" ? props.wind_kts : null;
        const category = getCategoryMeta(
            typeof props.category === "number" ? props.category : null,
            windKts
        ).category;

        let currentPosition: [number, number] | null = null;
        if (currentFeat?.geometry.type === "Point") {
            currentPosition = currentFeat.geometry.coordinates;
        }

        const forecastPoints = stormFeatures
            .filter(
                (f) =>
                    f.properties.feature_type === "consensus_point" ||
                    f.properties.feature_type === "forecast_point"
            )
            .sort((a, b) => (a.properties.tau_h ?? 0) - (b.properties.tau_h ?? 0));

        const sortedFeatures = [...stormFeatures].sort(
            (a, b) =>
                FEATURE_LAYER_ORDER.indexOf(a.properties.feature_type) -
                FEATURE_LAYER_ORDER.indexOf(b.properties.feature_type)
        );

        storms.push({
            stormId,
            name: String(props.name || stormId.toUpperCase()),
            basin,
            basinInfo,
            category,
            windKts,
            currentPosition,
            radiiNm: {
                ne: typeof wProps.radii_ne_nm === "number" ? wProps.radii_ne_nm : null,
                se: typeof wProps.radii_se_nm === "number" ? wProps.radii_se_nm : null,
                sw: typeof wProps.radii_sw_nm === "number" ? wProps.radii_sw_nm : null,
                nw: typeof wProps.radii_nw_nm === "number" ? wProps.radii_nw_nm : null,
            },
            hasNhcCone: stormFeatures.some((f) => f.properties.feature_type === "forecast_cone"),
            forecastPoints,
            features: sortedFeatures,
        });
    }

    return storms.sort((a, b) => (b.windKts ?? 0) - (a.windKts ?? 0));
}

export function buildStormTrackerUrl(options: {
    apiKey?: string;
    featureTypes?: string;
    model?: string;
    maskApiKey?: boolean;
}): string {
    const key = options.maskApiKey ? "{API key}" : options.apiKey || "{API key}";
    const params = new URLSearchParams();
    params.set("appid", key);

    if (options.model) {
        params.set("model", options.model);
    } else if (options.featureTypes && options.featureTypes !== "default") {
        params.set("feature_types", options.featureTypes);
    }

    return `https://api.openweathermap.org/data/2.5/storms/geojson?${params.toString()}`
        .replace("%7BAPI+key%7D", "{API key}")
        .replace("%2C", ",");
}

/**
 * Sample GeoJSON matching the OpenWeather Storm Tracker v2.5 specification.
 * Used as an interactive preview when no OPENWEATHER_API_KEY is configured or in Demo mode.
 */
export const SAMPLE_STORMS_GEOJSON: StormGeoJsonResponse = {
    type: "FeatureCollection",
    metadata: {
        generated_at: "2024-09-10T18:05:00Z",
        sources: ["atcf", "ecmwf", "nhc"],
        active_storms: 3,
        mode: "consensus",
    },
    features: [
        // 1. Atlantic Storm al052024 (Hurricane Francine - Cat 2 -> Cat 3)
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-92.8, 26.2],
                        [-91.5, 27.6],
                        [-90.2, 29.5],
                        [-88.8, 31.8],
                        [-87.2, 34.4],
                        [-85.1, 36.2],
                        [-86.6, 36.8],
                        [-89.3, 35.1],
                        [-91.5, 32.5],
                        [-92.7, 29.8],
                        [-93.4, 27.4],
                        [-92.8, 26.2],
                    ],
                ],
            },
            properties: {
                feature_type: "forecast_cone",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                source: "nhc",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-92.5, 26.3],
                        [-91.1, 27.8],
                        [-89.8, 29.7],
                        [-88.3, 32.1],
                        [-86.7, 34.8],
                        [-85.4, 36.0],
                        [-87.2, 36.2],
                        [-89.7, 34.3],
                        [-91.8, 31.9],
                        [-92.9, 29.4],
                        [-93.1, 27.2],
                        [-92.5, 26.3],
                    ],
                ],
            },
            properties: {
                feature_type: "uncertainty_cone",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-92.2, 27.8],
                        [-90.5, 27.0],
                        [-90.7, 25.1],
                        [-92.2, 24.9],
                        [-93.6, 25.5],
                        [-93.8, 27.1],
                        [-92.2, 27.8],
                    ],
                ],
            },
            properties: {
                feature_type: "wind_radii",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 0,
                wind_kts: 85,
                category: 2,
                radii_ne_nm: 120,
                radii_se_nm: 105,
                radii_sw_nm: 75,
                radii_nw_nm: 90,
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [-92.2, 26.4],
                    [-91.4, 28.0],
                    [-90.5, 29.8],
                    [-89.2, 32.0],
                    [-87.6, 34.4],
                    [-86.2, 35.9],
                ],
            },
            properties: {
                feature_type: "per_model_tracks",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                model: "ECMWF",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [-92.2, 26.4],
                    [-91.8, 28.2],
                    [-91.1, 30.2],
                    [-90.0, 32.5],
                    [-88.5, 34.7],
                    [-86.8, 36.1],
                ],
            },
            properties: {
                feature_type: "per_model_tracks",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                model: "AVNX",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [-92.2, 26.4],
                    [-91.5, 28.1],
                    [-90.7, 30.0],
                    [-89.5, 32.2],
                    [-88.0, 34.5],
                    [-86.5, 36.0],
                ],
            },
            properties: {
                feature_type: "consensus_track",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                category: 2,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-91.5, 28.1] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 12,
                wind_kts: 95,
                category: 2,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-90.7, 30.0] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 24,
                wind_kts: 100,
                category: 3,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-89.5, 32.2] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 48,
                wind_kts: 65,
                category: 1,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-88.0, 34.5] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 72,
                wind_kts: 40,
                category: 0,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-92.2, 26.4] },
            properties: {
                feature_type: "current_position",
                storm_id: "al052024",
                name: "Francine",
                basin: "AL",
                tau_h: 0,
                wind_kts: 85,
                category: 2,
                radii_ne_nm: 120,
                radii_se_nm: 105,
                radii_sw_nm: 75,
                radii_nw_nm: 90,
            },
        },

        // 2. Western Pacific Typhoon wp142024 (Typhoon Bebinca - no NHC cone)
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [134.8, 22.0],
                        [131.5, 24.4],
                        [127.8, 27.1],
                        [124.2, 29.6],
                        [120.8, 31.8],
                        [122.0, 33.4],
                        [126.4, 31.2],
                        [130.6, 28.4],
                        [134.2, 25.4],
                        [136.4, 23.1],
                        [134.8, 22.0],
                    ],
                ],
            },
            properties: {
                feature_type: "uncertainty_cone",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [135.4, 24.2],
                        [137.1, 22.9],
                        [136.8, 20.9],
                        [134.9, 20.8],
                        [133.5, 22.1],
                        [133.8, 23.8],
                        [135.4, 24.2],
                    ],
                ],
            },
            properties: {
                feature_type: "wind_radii",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 0,
                wind_kts: 118,
                category: 4,
                radii_ne_nm: 145,
                radii_se_nm: 130,
                radii_sw_nm: 100,
                radii_nw_nm: 120,
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [135.2, 22.4],
                    [132.4, 24.6],
                    [129.1, 27.1],
                    [125.6, 29.5],
                    [121.8, 31.9],
                ],
            },
            properties: {
                feature_type: "per_model_tracks",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                model: "ECMWF",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [135.2, 22.4],
                    [132.1, 24.9],
                    [128.6, 27.6],
                    [124.8, 30.2],
                    [121.2, 32.5],
                ],
            },
            properties: {
                feature_type: "consensus_track",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                category: 4,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [132.1, 24.9] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 24,
                wind_kts: 125,
                category: 4,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [128.6, 27.6] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 48,
                wind_kts: 138,
                category: 5,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [124.8, 30.2] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 72,
                wind_kts: 105,
                category: 3,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [121.2, 32.5] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 96,
                wind_kts: 70,
                category: 1,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [135.2, 22.4] },
            properties: {
                feature_type: "current_position",
                storm_id: "wp142024",
                name: "Bebinca",
                basin: "WP",
                tau_h: 0,
                wind_kts: 118,
                category: 4,
                radii_ne_nm: 145,
                radii_se_nm: 130,
                radii_sw_nm: 100,
                radii_nw_nm: 120,
            },
        },

        // 3. Eastern Pacific Tropical Storm ep092024 (Ileana)
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-108.5, 18.9],
                        [-109.6, 20.6],
                        [-110.2, 22.8],
                        [-110.8, 25.0],
                        [-112.1, 26.8],
                        [-110.3, 27.2],
                        [-108.6, 25.2],
                        [-107.8, 22.8],
                        [-107.6, 20.4],
                        [-108.5, 18.9],
                    ],
                ],
            },
            properties: {
                feature_type: "forecast_cone",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                source: "nhc",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-108.4, 19.1],
                        [-109.4, 20.7],
                        [-110.0, 22.9],
                        [-110.5, 25.0],
                        [-111.7, 26.6],
                        [-110.4, 26.9],
                        [-108.9, 24.9],
                        [-108.1, 22.6],
                        [-107.8, 20.3],
                        [-108.4, 19.1],
                    ],
                ],
            },
            properties: {
                feature_type: "uncertainty_cone",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "Polygon",
                coordinates: [
                    [
                        [-108.3, 20.2],
                        [-107.2, 19.5],
                        [-107.4, 18.1],
                        [-108.6, 18.0],
                        [-109.6, 18.8],
                        [-109.4, 19.9],
                        [-108.3, 20.2],
                    ],
                ],
            },
            properties: {
                feature_type: "wind_radii",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                tau_h: 0,
                wind_kts: 50,
                category: 0,
                radii_ne_nm: 70,
                radii_se_nm: 60,
                radii_sw_nm: 45,
                radii_nw_nm: 55,
            },
        },
        {
            type: "Feature",
            geometry: {
                type: "LineString",
                coordinates: [
                    [-108.4, 19.2],
                    [-109.2, 21.1],
                    [-109.7, 23.1],
                    [-110.2, 25.1],
                    [-111.1, 26.7],
                ],
            },
            properties: {
                feature_type: "consensus_track",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                category: 0,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-109.2, 21.1] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                tau_h: 24,
                wind_kts: 60,
                category: 0,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-109.7, 23.1] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                tau_h: 48,
                wind_kts: 55,
                category: 0,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-110.2, 25.1] },
            properties: {
                feature_type: "consensus_point",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                tau_h: 72,
                wind_kts: 35,
                category: 0,
            },
        },
        {
            type: "Feature",
            geometry: { type: "Point", coordinates: [-108.4, 19.2] },
            properties: {
                feature_type: "current_position",
                storm_id: "ep092024",
                name: "Ileana",
                basin: "EP",
                tau_h: 0,
                wind_kts: 50,
                category: 0,
                radii_ne_nm: 70,
                radii_se_nm: 60,
                radii_sw_nm: 45,
                radii_nw_nm: 55,
            },
        },
    ],
};
