"use client";

import React, { useEffect, useRef } from "react";
import type * as LeafletTypes from "leaflet";
import "leaflet/dist/leaflet.css";
import {
    formatWind,
    getCategoryMeta,
    StormFeature,
    WeatherUnit,
} from "@/lib/storm-tracker";
import type { TrackedLocation } from "@/context/SettingsContext";

export type BasemapStyle = "auto" | "osm" | "satellite";
export type WeatherTileOverlay = "none" | "wind_new" | "clouds_new" | "precipitation_new" | "pressure_new";

export interface MapBoundsPreset {
    id: string;
    label: string;
    bounds: [[number, number], [number, number]]; // [[southLat, westLon], [northLat, eastLon]]
}

export const MAP_VIEWPORT_PRESETS: MapBoundsPreset[] = [
    { id: "global", label: "Global Basins", bounds: [[-50, -170], [58, 170]] },
    { id: "al", label: "AL · Atlantic", bounds: [[8, -100], [45, -20]] },
    { id: "ep_cp", label: "EP/CP · E/C Pacific", bounds: [[5, -170], [38, -82]] },
    { id: "wp", label: "WP · W. Pacific", bounds: [[5, 105], [42, 165]] },
    { id: "io_sh", label: "IO/SH · Indian & South", bounds: [[-38, 38], [28, 165]] },
];

const MODEL_COLORS: Record<string, string> = {
    ECMWF: "#06b6d4",
    AVNX: "#f59e0b",
    UKM: "#10b981",
    HWRF: "#ec4899",
};

interface StormLeafletMapProps {
    features: StormFeature[];
    selectedStormId: string | null;
    onSelectStorm: (stormId: string) => void;
    weatherUnit: WeatherUnit;
    location: TrackedLocation | null;
    viewportPresetId: string;
    focusTarget: { lat: number; lon: number; zoom: number; nonce: number } | null;
    basemapStyle: BasemapStyle;
    weatherOverlay: WeatherTileOverlay;
    apiKeyInput: string;
    isDark: boolean;
}

function toLatLng([lon, lat]: [number, number]): [number, number] {
    return [lat, lon];
}

function buildTextBadge(text: string, colorHex?: string): HTMLElement {
    const wrap = document.createElement("div");
    wrap.style.display = "inline-flex";
    wrap.style.alignItems = "center";
    wrap.style.gap = "6px";
    wrap.style.fontSize = "12px";
    wrap.style.fontWeight = "600";

    if (colorHex) {
        const dot = document.createElement("span");
        dot.style.width = "8px";
        dot.style.height = "8px";
        dot.style.borderRadius = "9999px";
        dot.style.backgroundColor = colorHex;
        dot.style.display = "inline-block";
        wrap.appendChild(dot);
    }

    const label = document.createElement("span");
    label.textContent = text;
    wrap.appendChild(label);
    return wrap;
}

export const StormLeafletMap = ({
    features,
    selectedStormId,
    onSelectStorm,
    weatherUnit,
    location,
    viewportPresetId,
    focusTarget,
    basemapStyle,
    weatherOverlay,
    apiKeyInput,
    isDark,
}: StormLeafletMapProps) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const mapRef = useRef<LeafletTypes.Map | null>(null);
    const leafletRef = useRef<typeof LeafletTypes | null>(null);
    const baseLayerRef = useRef<LeafletTypes.TileLayer | null>(null);
    const weatherLayerRef = useRef<LeafletTypes.TileLayer | null>(null);
    const stormLayerGroupRef = useRef<LeafletTypes.LayerGroup | null>(null);
    const userLayerGroupRef = useRef<LeafletTypes.LayerGroup | null>(null);
    const onSelectStormRef = useRef(onSelectStorm);

    useEffect(() => {
        onSelectStormRef.current = onSelectStorm;
    }, [onSelectStorm]);

    // Initialize Leaflet Map once on client
    useEffect(() => {
        let cancelled = false;

        const initMap = async () => {
            if (!containerRef.current || mapRef.current) return;
            const L = await import("leaflet");
            if (cancelled || !containerRef.current) return;

            leafletRef.current = L;

            const map = L.map(containerRef.current, {
                center: [18, -20],
                zoom: 2,
                minZoom: 2,
                maxZoom: 16,
                worldCopyJump: true,
                zoomControl: true,
            });

            stormLayerGroupRef.current = L.layerGroup().addTo(map);
            userLayerGroupRef.current = L.layerGroup().addTo(map);
            mapRef.current = map;

            const initialPreset = MAP_VIEWPORT_PRESETS.find((p) => p.id === viewportPresetId);
            if (initialPreset) {
                map.fitBounds(initialPreset.bounds, { padding: [20, 20] });
            }
        };

        initMap();

        return () => {
            cancelled = true;
            if (mapRef.current) {
                mapRef.current.remove();
                mapRef.current = null;
            }
            baseLayerRef.current = null;
            weatherLayerRef.current = null;
            stormLayerGroupRef.current = null;
            userLayerGroupRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Update Basemap Tile API layer when basemapStyle or theme changes
    useEffect(() => {
        const map = mapRef.current;
        const L = leafletRef.current;
        if (!map || !L) return;

        if (baseLayerRef.current) {
            map.removeLayer(baseLayerRef.current);
            baseLayerRef.current = null;
        }

        let tileUrl = "";
        let attribution = "";

        if (basemapStyle === "osm") {
            tileUrl = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
            attribution = "&copy; OpenStreetMap contributors";
        } else if (basemapStyle === "satellite") {
            tileUrl =
                "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
            attribution = "Tiles &copy; Esri";
        } else {
            tileUrl = isDark
                ? "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
                : "https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png";
            attribution = "&copy; OpenStreetMap &copy; CARTO";
        }

        baseLayerRef.current = L.tileLayer(tileUrl, {
            attribution,
            maxZoom: 18,
        }).addTo(map);
        baseLayerRef.current.bringToBack();
    }, [basemapStyle, isDark, features]); // features dependency ensures initial mount sync once leafletRef resolves

    // Update OpenWeather Weather Tile Overlay
    useEffect(() => {
        const map = mapRef.current;
        const L = leafletRef.current;
        if (!map || !L) return;

        if (weatherLayerRef.current) {
            map.removeLayer(weatherLayerRef.current);
            weatherLayerRef.current = null;
        }

        if (weatherOverlay === "none") return;

        const keyParam = apiKeyInput.trim() ? `&appid=${encodeURIComponent(apiKeyInput.trim())}` : "";
        const overlayUrl = `/api/weather/tiles?layer=${encodeURIComponent(weatherOverlay)}&z={z}&x={x}&y={y}${keyParam}`;

        weatherLayerRef.current = L.tileLayer(overlayUrl, {
            opacity: 0.65,
            maxZoom: 18,
            attribution: "Weather &copy; OpenWeather",
        }).addTo(map);
    }, [weatherOverlay, apiKeyInput, features]);

    // Render bottom-up GeoJSON storm layers
    useEffect(() => {
        const map = mapRef.current;
        const L = leafletRef.current;
        const group = stormLayerGroupRef.current;
        if (!map || !L || !group) return;

        group.clearLayers();

        for (const feature of features) {
            const ft = feature.properties.feature_type;
            const sid = String(feature.properties.storm_id || feature.properties.id || "").toLowerCase();
            const stormName = String(feature.properties.name || sid.toUpperCase());
            const isSelected = selectedStormId === sid;
            const catMeta = getCategoryMeta(
                typeof feature.properties.category === "number" ? feature.properties.category : null,
                typeof feature.properties.wind_kts === "number" ? feature.properties.wind_kts : null
            );

            if (ft === "forecast_cone" && feature.geometry.type === "Polygon") {
                const rings = feature.geometry.coordinates.map((ring) => ring.map(toLatLng));
                const poly = L.polygon(rings, {
                    color: "#0284c7",
                    weight: isSelected ? 2.4 : 1.5,
                    dashArray: "6 4",
                    fillColor: "#0ea5e9",
                    fillOpacity: 0.16,
                });
                poly.bindTooltip(buildTextBadge(`${stormName} · Official NHC Cone`, "#0284c7"), {
                    sticky: true,
                });
                poly.on("click", () => onSelectStormRef.current(sid));
                poly.addTo(group);
            } else if (ft === "uncertainty_cone" && feature.geometry.type === "Polygon") {
                const rings = feature.geometry.coordinates.map((ring) => ring.map(toLatLng));
                const poly = L.polygon(rings, {
                    color: "#8b5cf6",
                    weight: isSelected ? 2 : 1.2,
                    fillColor: "#8b5cf6",
                    fillOpacity: 0.2,
                });
                poly.bindTooltip(buildTextBadge(`${stormName} · OpenWeather Uncertainty Cone`, "#8b5cf6"), {
                    sticky: true,
                });
                poly.on("click", () => onSelectStormRef.current(sid));
                poly.addTo(group);
            } else if ((ft === "wind_radii" || ft === "forecast_wind_radii") && feature.geometry.type === "Polygon") {
                const rings = feature.geometry.coordinates.map((ring) => ring.map(toLatLng));
                const poly = L.polygon(rings, {
                    color: catMeta.color,
                    weight: 1.5,
                    opacity: 0.8,
                    fillColor: catMeta.color,
                    fillOpacity: 0.24,
                });
                poly.bindTooltip(
                    buildTextBadge(`${stormName} · ≥34 kt Wind Zone (${catMeta.shortLabel})`, catMeta.color),
                    { sticky: true }
                );
                poly.on("click", () => onSelectStormRef.current(sid));
                poly.addTo(group);
            } else if (ft === "per_model_tracks" && feature.geometry.type === "LineString") {
                const modelName = String(feature.properties.model || "MODEL").toUpperCase();
                const modelColor = MODEL_COLORS[modelName] ?? "#94a3b8";
                const line = L.polyline(feature.geometry.coordinates.map(toLatLng), {
                    color: modelColor,
                    weight: 2,
                    opacity: 0.8,
                    dashArray: "4 4",
                });
                line.bindTooltip(buildTextBadge(`${stormName} · ${modelName} model`, modelColor), {
                    sticky: true,
                });
                line.on("click", () => onSelectStormRef.current(sid));
                line.addTo(group);
            } else if ((ft === "consensus_track" || ft === "forecast_track") && feature.geometry.type === "LineString") {
                const line = L.polyline(feature.geometry.coordinates.map(toLatLng), {
                    color: catMeta.color,
                    weight: isSelected ? 4 : 2.8,
                    opacity: 0.95,
                });
                line.bindTooltip(
                    buildTextBadge(
                        `${stormName} · ${ft === "forecast_track" ? "Model Track" : "Consensus Track"}`,
                        catMeta.color
                    ),
                    { sticky: true }
                );
                line.on("click", () => onSelectStormRef.current(sid));
                line.addTo(group);
            } else if ((ft === "consensus_point" || ft === "forecast_point") && feature.geometry.type === "Point") {
                const latLng = toLatLng(feature.geometry.coordinates);
                const tau = feature.properties.tau_h;
                const wind = typeof feature.properties.wind_kts === "number" ? feature.properties.wind_kts : null;
                const marker = L.circleMarker(latLng, {
                    radius: isSelected ? 5.5 : 4,
                    color: "#ffffff",
                    weight: 1.5,
                    fillColor: catMeta.color,
                    fillOpacity: 1,
                });
                const labelText = `${typeof tau === "number" ? `+${tau}h` : ""} ${formatWind(wind, weatherUnit)} (${catMeta.shortLabel})`.trim();
                marker.bindTooltip(buildTextBadge(labelText, catMeta.color), {
                    permanent: isSelected && typeof tau === "number",
                    direction: "top",
                    offset: [0, -6],
                    className: "storm-map-tooltip",
                });
                marker.on("click", () => onSelectStormRef.current(sid));
                marker.addTo(group);
            } else if (ft === "current_position" && feature.geometry.type === "Point") {
                const latLng = toLatLng(feature.geometry.coordinates);
                const wind = typeof feature.properties.wind_kts === "number" ? feature.properties.wind_kts : null;

                const iconEl = document.createElement("div");
                iconEl.className = "storm-eye-marker";

                const pulse = document.createElement("span");
                pulse.className = "storm-eye-pulse";
                pulse.style.borderColor = catMeta.color;
                iconEl.appendChild(pulse);

                const core = document.createElement("span");
                core.className = "storm-eye-core";
                core.style.backgroundColor = catMeta.color;
                iconEl.appendChild(core);

                const label = document.createElement("span");
                label.className = "storm-eye-label";
                label.textContent = `${stormName} (${catMeta.shortLabel})`;
                iconEl.appendChild(label);

                const marker = L.marker(latLng, {
                    icon: L.divIcon({
                        html: iconEl,
                        className: "storm-div-icon",
                        iconSize: [18, 18],
                        iconAnchor: [9, 9],
                    }),
                });
                marker.bindTooltip(
                    buildTextBadge(`${stormName} (${sid}) · ${formatWind(wind, weatherUnit)}`, catMeta.color),
                    { direction: "top", offset: [0, -10] }
                );
                marker.on("click", () => onSelectStormRef.current(sid));
                marker.addTo(group);
            }
        }
    }, [features, selectedStormId, weatherUnit]);

    // Render User Tracked Location Marker
    useEffect(() => {
        const L = leafletRef.current;
        const userGroup = userLayerGroupRef.current;
        if (!L || !userGroup) return;

        userGroup.clearLayers();
        if (!location) return;

        const latLng: [number, number] = [location.latitude, location.longitude];

        L.circle(latLng, {
            radius: Math.max(location.accuracy, 500),
            color: "#10b981",
            weight: 1.5,
            fillColor: "#10b981",
            fillOpacity: 0.14,
        }).addTo(userGroup);

        const el = document.createElement("div");
        el.className = "storm-eye-marker";

        const pulse = document.createElement("span");
        pulse.className = "storm-eye-pulse";
        pulse.style.borderColor = "#10b981";
        el.appendChild(pulse);

        const core = document.createElement("span");
        core.className = "storm-eye-core";
        core.style.backgroundColor = "#10b981";
        el.appendChild(core);

        const label = document.createElement("span");
        label.className = "storm-eye-label";
        label.style.backgroundColor = "#065f46";
        label.textContent = "You";
        el.appendChild(label);

        L.marker(latLng, {
            icon: L.divIcon({
                html: el,
                className: "storm-div-icon",
                iconSize: [18, 18],
                iconAnchor: [9, 9],
            }),
        })
            .bindTooltip(
                buildTextBadge(
                    `Your Location (${location.latitude.toFixed(3)}°, ${location.longitude.toFixed(3)}°)`,
                    "#10b981"
                ),
                { direction: "top", offset: [0, -10] }
            )
            .addTo(userGroup);
    }, [location]);

    // Fly to basin preset when selected
    useEffect(() => {
        const map = mapRef.current;
        if (!map) return;
        const preset = MAP_VIEWPORT_PRESETS.find((p) => p.id === viewportPresetId);
        if (preset) {
            map.flyToBounds(preset.bounds, { padding: [24, 24], duration: 0.8 });
        }
    }, [viewportPresetId]);

    // Fly to explicit target (selected storm or tracked user location)
    useEffect(() => {
        const map = mapRef.current;
        if (!map || !focusTarget) return;
        map.flyTo([focusTarget.lat, focusTarget.lon], focusTarget.zoom, { duration: 0.85 });
    }, [focusTarget]);

    return (
        <div
            ref={containerRef}
            className="w-full h-[380px] sm:h-[460px] rounded-2xl overflow-hidden border border-black/10 dark:border-white/10 z-0"
            aria-label="Interactive Leaflet Storm Tracker Map"
        />
    );
};
