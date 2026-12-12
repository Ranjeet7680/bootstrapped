import { NextResponse } from "next/server";

const ALLOWED_LAYERS = new Set([
    "clouds_new",
    "precipitation_new",
    "pressure_new",
    "wind_new",
    "temp_new",
]);

export async function GET(req: Request) {
    const { searchParams } = new URL(req.url);
    const layer = searchParams.get("layer") || "wind_new";
    const z = Number(searchParams.get("z"));
    const x = Number(searchParams.get("x"));
    const y = Number(searchParams.get("y"));
    const queryKey = searchParams.get("appid")?.trim();

    if (!ALLOWED_LAYERS.has(layer)) {
        return NextResponse.json({ error: "Invalid weather tile layer" }, { status: 400 });
    }
    if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y) || z < 0 || z > 18) {
        return NextResponse.json({ error: "Invalid tile coordinates" }, { status: 400 });
    }

    const apiKey = queryKey || process.env.OPENWEATHER_API_KEY?.trim();
    if (!apiKey) {
        return NextResponse.json({ error: "OPENWEATHER_API_KEY not configured" }, { status: 404 });
    }

    const tileUrl = `https://tile.openweathermap.org/map/${layer}/${z}/${x}/${y}.png?appid=${encodeURIComponent(apiKey)}`;

    try {
        const res = await fetch(tileUrl, { next: { revalidate: 900 } });
        if (!res.ok) {
            return NextResponse.json({ error: `Upstream tile error (${res.status})` }, { status: res.status });
        }
        const buffer = await res.arrayBuffer();
        return new NextResponse(buffer, {
            headers: {
                "Content-Type": "image/png",
                "Cache-Control": "public, s-maxage=900, stale-while-revalidate=1800",
            },
        });
    } catch {
        return NextResponse.json({ error: "Failed to fetch weather tile" }, { status: 502 });
    }
}
