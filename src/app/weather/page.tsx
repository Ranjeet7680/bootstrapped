import { StormTrackerDashboard } from "@/components/features/StormTrackerDashboard";

export const metadata = {
    title: "Weather & Storm Tracker | Ranjeet Kumar",
    description:
        "OpenWeather Storm Tracker v2.5 GeoJSON tropical cyclone map, layer inspector, and API integration guide.",
};

export default function WeatherPage() {
    return (
        <main className="min-h-screen pt-24 pb-16">
            <StormTrackerDashboard />
        </main>
    );
}
