import { VideoLibrary } from "@/components/sections/VideoLibrary";

export const metadata = {
    title: "Video Library | Ranjeet Kumar",
    description: "Explore YouTube technical demos, AI system walkthroughs, and embedded LinkedIn video posts.",
};

export default function VideoPage() {
    return (
        <main className="min-h-screen pt-20 pb-16">
            <VideoLibrary />
        </main>
    );
}
