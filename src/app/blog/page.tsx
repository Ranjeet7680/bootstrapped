import { Insights } from "@/components/sections/Insights";

export const metadata = {
    title: "Blog & Insights | Ranjeet Kumar",
    description: "Explore the latest Instagram tech reels, AI project demos, and insights by Ranjeet Kumar.",
};

export default function BlogPage() {
    return (
        <main className="min-h-screen pt-20 pb-16">
            <Insights />
        </main>
    );
}
