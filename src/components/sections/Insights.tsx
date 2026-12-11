"use client";

import { useEffect, useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { Button3D } from "@/components/ui/Button3D";
import { Instagram, Sparkles, ExternalLink, Play, Film, Award, Cpu } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const instagramPosts = [
    { 
        id: 1, 
        url: "https://www.instagram.com/p/DasILnmCR9X/", 
        title: "IIT Roorkee Campus Update", 
        category: "campus",
        tag: "Campus & Tech",
        type: "Post"
    },
    { 
        id: 2, 
        url: "https://www.instagram.com/reel/DaqOZV7J0jS/", 
        title: "Drone Chased Me! 4K Autonomous Tracking", 
        category: "drones",
        tag: "Drone & AI Reel",
        type: "Reel"
    },
    { 
        id: 3, 
        url: "https://www.instagram.com/reel/Damw_V8J66j/", 
        title: "GenAI Coding & ML Algorithms", 
        category: "ai",
        tag: "GenAI Code Reel",
        type: "Reel"
    },
    { 
        id: 4, 
        url: "https://www.instagram.com/p/DTA1iUPiXEE/", 
        title: "IIT Roorkee i-HUB Project Ceremony", 
        category: "campus",
        tag: "i-HUB Project",
        type: "Post"
    },
    { 
        id: 5, 
        url: "https://www.instagram.com/p/DS2ULeqDy2M/", 
        title: "LLM Multimodal Specialist Showcase", 
        category: "ai",
        tag: "LLM & Handshake",
        type: "Post"
    },
    { 
        id: 6, 
        url: "https://www.instagram.com/reel/DSkuZRNjeM3/", 
        title: "Python ML Algorithm Optimization", 
        category: "ai",
        tag: "Python ML Reel",
        type: "Reel"
    },
    { 
        id: 7, 
        url: "https://www.instagram.com/p/DSj0U-3DYdD/", 
        title: "Data Science & Risk Analytics Insights", 
        category: "ai",
        tag: "Analytics Post",
        type: "Post"
    },
    { 
        id: 8, 
        url: "https://www.instagram.com/p/DShcxYmjWU4/", 
        title: "Tech Community & Software Architecture", 
        category: "campus",
        tag: "Community Tech",
        type: "Post"
    },
    { 
        id: 9, 
        url: "https://www.instagram.com/reel/DSfUGyODVV7/", 
        title: "AI Agent Development Walkthrough", 
        category: "ai",
        tag: "AI Agent Reel",
        type: "Reel"
    },
    { 
        id: 10, 
        url: "https://www.instagram.com/p/DQL_L80jw49/", 
        title: "Hackathon Winner Highlight & Awards", 
        category: "awards",
        tag: "Hackathon Winner",
        type: "Post"
    },
];

export const Insights = () => {
    const [filter, setFilter] = useState<"all" | "reels" | "ai" | "campus" | "awards">("all");

    useEffect(() => {
        // Dynamically load & trigger Instagram embed script
        const scriptId = "instagram-embed-script";
        let script = document.getElementById(scriptId) as HTMLScriptElement;

        if (!script) {
            script = document.createElement("script");
            script.id = scriptId;
            script.src = "//www.instagram.com/embed.js";
            script.async = true;
            document.body.appendChild(script);
        } else {
            // @ts-ignore
            if (window.instgrm && window.instgrm.Embeds) {
                // @ts-ignore
                window.instgrm.Embeds.process();
            }
        }
    }, [filter]);

    const filteredPosts = instagramPosts.filter(post => {
        if (filter === "reels") return post.type === "Reel";
        if (filter === "all") return true;
        return post.category === filter;
    });

    return (
        <SectionWrapper id="insights">
            {/* Section Header */}
            <div className="text-center mb-12">
                <span className="text-xs font-semibold uppercase tracking-widest text-pink-500 bg-pink-500/10 px-3 py-1 rounded-full border border-pink-500/20 inline-flex items-center gap-1.5 mb-3">
                    <Instagram className="w-3.5 h-3.5" /> Instagram Tech Feed & Reels
                </span>
                <h2 className="text-4xl sm:text-5xl font-bold font-heading mb-4 text-gray-900 dark:text-white">
                    Latest Insights & Media
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-base mb-6">
                    Follow my latest AI Reels, drone flight tracking, live project walkthroughs, and campus highlights from <span className="font-bold text-pink-500">@ranjeet_kumar_tech</span>.
                </p>

                {/* Follow Instagram Button CTA */}
                <div className="flex justify-center mb-8">
                    <a
                        href="https://www.instagram.com/ranjeet_kumar_tech/"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <Button3D
                            variant="primary"
                            className="bg-gradient-to-r from-pink-600 via-purple-600 to-indigo-600 text-white border-0 shadow-lg shadow-pink-500/25 px-6 py-2.5 rounded-full"
                        >
                            <Instagram className="w-4 h-4 mr-2" /> Follow @ranjeet_kumar_tech <ExternalLink className="w-3.5 h-3.5 ml-1" />
                        </Button3D>
                    </a>
                </div>

                {/* Filter Navigation Bar */}
                <div className="flex flex-wrap justify-center gap-2 sm:gap-3">
                    <button
                        onClick={() => setFilter("all")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            filter === "all"
                                ? "bg-gradient-to-r from-pink-600 to-purple-600 text-white shadow-lg shadow-pink-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Sparkles className="w-4 h-4" /> All ({instagramPosts.length})
                    </button>
                    <button
                        onClick={() => setFilter("reels")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            filter === "reels"
                                ? "bg-pink-600 text-white shadow-lg shadow-pink-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Film className="w-4 h-4 text-pink-400" /> Video Reels (5)
                    </button>
                    <button
                        onClick={() => setFilter("ai")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            filter === "ai"
                                ? "bg-purple-600 text-white shadow-lg shadow-purple-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Cpu className="w-4 h-4 text-purple-400" /> AI & Code
                    </button>
                    <button
                        onClick={() => setFilter("campus")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            filter === "campus"
                                ? "bg-indigo-600 text-white shadow-lg shadow-indigo-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Award className="w-4 h-4 text-indigo-400" /> Campus & Tech
                    </button>
                </div>
            </div>

            {/* Grid Container */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                <AnimatePresence mode="popLayout">
                    {filteredPosts.map((post, index) => (
                        <motion.div
                            key={post.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.35, delay: index * 0.04 }}
                        >
                            <GlassCard className="p-4 flex flex-col h-full overflow-hidden hover:shadow-2xl hover:border-pink-500/40 transition-all duration-300 group">
                                {/* Card Top Bar */}
                                <div className="w-full flex justify-between items-center mb-3 px-1">
                                    <div className="flex items-center gap-2">
                                        <span className="p-1.5 bg-gradient-to-r from-pink-500 to-purple-600 text-white rounded-lg shadow-md">
                                            {post.type === "Reel" ? <Film className="w-3.5 h-3.5" /> : <Instagram className="w-3.5 h-3.5" />}
                                        </span>
                                        <h3 className="font-bold text-xs sm:text-sm text-gray-900 dark:text-white line-clamp-1 group-hover:text-pink-500 transition-colors">
                                            {post.title}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-pink-500 bg-pink-500/10 border border-pink-500/20 px-2 py-0.5 rounded-full shrink-0">
                                        {post.tag}
                                    </span>
                                </div>

                                {/* Instagram Embed Container */}
                                <div className="w-full flex-1 rounded-2xl overflow-hidden bg-slate-950/80 border border-white/10 p-1 flex justify-center items-center min-h-[460px] max-h-[520px] overflow-y-auto custom-scrollbar">
                                    <blockquote
                                        className="instagram-media"
                                        data-instgrm-captioned
                                        data-instgrm-permalink={`${post.url}?utm_source=ig_embed&amp;utm_campaign=loading`}
                                        data-instgrm-version="14"
                                        style={{
                                            background: "#0f172a",
                                            border: "0",
                                            borderRadius: "16px",
                                            margin: "1px",
                                            width: "100%",
                                            maxWidth: "540px",
                                            minWidth: "260px",
                                            padding: "0"
                                        }}
                                    >
                                        <div style={{ padding: "16px" }}>
                                            <a
                                                href={`${post.url}?utm_source=ig_embed&amp;utm_campaign=loading`}
                                                style={{
                                                    background: "#0f172a",
                                                    lineHeight: 0,
                                                    padding: "0 0",
                                                    textAlign: "center",
                                                    textDecoration: "none",
                                                    width: "100%"
                                                }}
                                                target="_blank"
                                            >
                                                <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
                                                    <div style={{ backgroundColor: "#1e293b", borderRadius: "50%", height: "40px", marginRight: "14px", width: "40px" }}></div>
                                                    <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, justifyContent: "center" }}>
                                                        <div style={{ backgroundColor: "#1e293b", borderRadius: "4px", height: "14px", marginBottom: "6px", width: "100px" }}></div>
                                                        <div style={{ backgroundColor: "#1e293b", borderRadius: "4px", height: "14px", width: "60px" }}></div>
                                                    </div>
                                                </div>
                                                <div style={{ padding: "19% 0" }}></div>
                                                <div style={{ display: "block", height: "50px", margin: "0 auto 12px", width: "50px" }}>
                                                    <Instagram className="w-12 h-12 mx-auto text-pink-500" />
                                                </div>
                                                <div style={{ paddingTop: "8px" }}>
                                                    <div style={{ color: "#ec4899", fontFamily: "Arial,sans-serif", fontSize: "14px", fontWeight: 600, lineHeight: "18px" }}>
                                                        View Post on Instagram
                                                    </div>
                                                </div>
                                            </a>
                                        </div>
                                    </blockquote>
                                </div>

                                {/* Footer Action */}
                                <div className="mt-3 flex justify-between items-center px-1">
                                    <span className="text-[11px] text-gray-500 font-mono">@ranjeet_kumar_tech</span>
                                    <a
                                        href={post.url}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-pink-500 hover:text-pink-400 flex items-center gap-1 font-semibold transition-colors"
                                    >
                                        Open Reel <ExternalLink className="w-3 h-3" />
                                    </a>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </SectionWrapper>
    );
};
