import { NextResponse } from "next/server";

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const lat = Number(searchParams.get("lat"));
    const lon = Number(searchParams.get("lon"));

    if (!Number.isFinite(lat) || !Number.isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) {
        return NextResponse.json({ error: "Valid lat and lon query parameters are required." }, { status: 400 });
    }

    const owKey = process.env.OPENWEATHER_API_KEY?.trim();

    if (owKey) {
        try {
            const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${encodeURIComponent(owKey)}`;
            const res = await fetch(url, { next: { revalidate: 600 } });
            if (res.ok) {
                const data = await res.json();
                return NextResponse.json({
                    provider: "openweather",
                    locationName: data.name || `${lat.toFixed(2)}, ${lon.toFixed(2)}`,
                    country: data.sys?.country || "",
                    tempC: typeof data.main?.temp === "number" ? Math.round(data.main.temp * 10) / 10 : null,
                    windMs: typeof data.wind?.speed === "number" ? data.wind.speed : null,
                    windKts: typeof data.wind?.speed === "number" ? Math.round(data.wind.speed / 0.514444) : null,
                    humidity: typeof data.main?.humidity === "number" ? data.main.humidity : null,
                    condition: data.weather?.[0]?.description || "Clear",
                });
            }
        } catch {
            // Fall through to Open-Meteo
        }
    }

    // Free, keyless live current weather fallback via Open-Meteo
    try {
        const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=kn`;
        const res = await fetch(meteoUrl, { next: { revalidate: 600 } });
        if (!res.ok) {
            return NextResponse.json({ error: `Weather lookup failed (${res.status})` }, { status: res.status });
        }
        const data = await res.json();
        const cur = data.current ?? {};
        const windKts = typeof cur.wind_speed_10m === "number" ? Math.round(cur.wind_speed_10m) : null;
        return NextResponse.json({
            provider: "open-meteo",
            locationName: `${lat.toFixed(2)}°, ${lon.toFixed(2)}°`,
            country: "",
            tempC: typeof cur.temperature_2m === "number" ? Math.round(cur.temperature_2m * 10) / 10 : null,
            windMs: windKts !== null ? Math.round(windKts * 0.514444 * 10) / 10 : null,
            windKts,
            humidity: typeof cur.relative_humidity_2m === "number" ? cur.relative_humidity_2m : null,
            condition: describeWmoCode(cur.weather_code),
        });
    } catch (err) {
        return NextResponse.json(
            { error: err instanceof Error ? err.message : "Failed to fetch local weather" },
            { status: 502 }
        );
    }
}

function describeWmoCode(code: unknown): string {
    if (typeof code !== "number") return "Current conditions";
    if (code === 0) return "Clear sky";
    if (code <= 3) return "Partly cloudy";
    if (code <= 48) return "Foggy";
    if (code <= 67) return "Rain";
    if (code <= 77) return "Snow";
    if (code <= 82) return "Rain showers";
    if (code >= 95) return "Thunderstorm";
    return "Cloudy";
}
