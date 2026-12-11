import { NextResponse } from "next/server";
import {
    SAMPLE_STORMS_GEOJSON,
    StormGeoJsonResponse,
    StormFeature,
} from "@/lib/storm-tracker";

const OPENWEATHER_STORMS_URL = "https://api.openweathermap.org/data/2.5/storms/geojson";

function filterDemoPayload(
    featureTypesParam: string | null,
    modelParam: string | null
): StormGeoJsonResponse {
    let features: StormFeature[] = SAMPLE_STORMS_GEOJSON.features;

    if (modelParam) {
        const modelUpper = modelParam.toUpperCase();
        // Simulate single-model mode: show forecast_track/point/wind_radii derived from matching model or consensus
        const matchingModelTracks = features.filter(
            (f) =>
                f.properties.feature_type === "per_model_tracks" &&
                String(f.properties.model || "").toUpperCase() === modelUpper
        );

        const stormsWithModel = new Set(
            matchingModelTracks.map((f) => String(f.properties.storm_id || "").toLowerCase())
        );

        const singleModelFeatures: StormFeature[] = [];
        for (const f of features) {
            const sid = String(f.properties.storm_id || "").toLowerCase();
            if (stormsWithModel.size > 0 && !stormsWithModel.has(sid)) continue;

            if (
                f.properties.feature_type === "per_model_tracks" &&
                String(f.properties.model || "").toUpperCase() === modelUpper
            ) {
                singleModelFeatures.push({
                    ...f,
                    properties: { ...f.properties, feature_type: "forecast_track" },
                });
            } else if (f.properties.feature_type === "consensus_point") {
                singleModelFeatures.push({
                    ...f,
                    properties: { ...f.properties, feature_type: "forecast_point", model: modelUpper },
                });
            } else if (f.properties.feature_type === "wind_radii") {
                singleModelFeatures.push({
                    ...f,
                    properties: { ...f.properties, feature_type: "forecast_wind_radii", model: modelUpper },
                });
            } else if (f.properties.feature_type === "current_position") {
                singleModelFeatures.push({
                    ...f,
                    properties: { ...f.properties, model: modelUpper },
                });
            }
        }

        const activeIds = new Set(
            singleModelFeatures.map((f) => String(f.properties.storm_id || "").toLowerCase())
        );

        return {
            type: "FeatureCollection",
            metadata: {
                generated_at: SAMPLE_STORMS_GEOJSON.metadata.generated_at,
                sources: [modelUpper.toLowerCase()],
                active_storms: activeIds.size,
                mode: "single_model",
                model: modelUpper,
            },
            features: singleModelFeatures,
        };
    }

    if (featureTypesParam && featureTypesParam !== "all") {
        const requested = new Set(
            featureTypesParam
                .split(",")
                .map((s) => s.trim())
                .filter(Boolean)
        );
        features = features.filter((f) => requested.has(f.properties.feature_type));
    } else if (!featureTypesParam) {
        // Default consensus call excludes per_model_tracks
        features = features.filter((f) => f.properties.feature_type !== "per_model_tracks");
    }

    return {
        ...SAMPLE_STORMS_GEOJSON,
        features,
    };
}

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const featureTypes = searchParams.get("feature_types");
    const model = searchParams.get("model");
    const demo = searchParams.get("demo") === "true";

    const headerKey = req.headers.get("x-openweather-appid")?.trim();
    const envKey = process.env.OPENWEATHER_API_KEY?.trim();
    const apiKey = headerKey || envKey;

    if (demo || !apiKey) {
        const demoData = filterDemoPayload(featureTypes, model);
        return NextResponse.json(
            {
                ...demoData,
                _meta: {
                    sourceMode: "demo",
                    hasServerApiKey: Boolean(envKey),
                },
            },
            {
                headers: {
                    "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
                },
            }
        );
    }

    const upstreamParams = new URLSearchParams();
    upstreamParams.set("appid", apiKey);
    if (model) {
        upstreamParams.set("model", model);
    } else if (featureTypes) {
        upstreamParams.set("feature_types", featureTypes);
    }

    const upstreamUrl = `${OPENWEATHER_STORMS_URL}?${upstreamParams.toString()}`;

    try {
        const response = await fetch(upstreamUrl, {
            next: { revalidate: 1800 }, // 30 minutes per Storm Tracker polling recommendation
        });

        if (!response.ok) {
            const errorBody = await response.text();
            return NextResponse.json(
                {
                    error: `OpenWeather Storm Tracker returned HTTP ${response.status}`,
                    details: errorBody.slice(0, 300),
                    _meta: {
                        sourceMode: "live_error",
                        hasServerApiKey: Boolean(envKey),
                    },
                },
                { status: response.status }
            );
        }

        const data = (await response.json()) as StormGeoJsonResponse;
        return NextResponse.json(
            {
                ...data,
                _meta: {
                    sourceMode: "live",
                    hasServerApiKey: Boolean(envKey),
                },
            },
            {
                headers: {
                    // Snapshot rebuilds roughly hourly; 30m cache matches polling guidance
                    "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
                },
            }
        );
    } catch (err) {
        return NextResponse.json(
            {
                error: "Failed to reach OpenWeather Storm Tracker endpoint.",
                details: err instanceof Error ? err.message : "Unknown network error",
                _meta: {
                    sourceMode: "live_error",
                    hasServerApiKey: Boolean(envKey),
                },
            },
            { status: 502 }
        );
    }
}
