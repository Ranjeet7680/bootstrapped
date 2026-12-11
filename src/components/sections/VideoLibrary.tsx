"use client";

import { useState } from "react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { Video, Youtube, Linkedin, Sparkles, ExternalLink } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const youtubeVideos = [
    {
        id: "yt-1",
        title: "AI Project Showcase & System Walkthrough 1",
        src: "https://www.youtube.com/embed/6z4pZ8qeOts?si=q2TtSe-Sc9k7ToNq",
        type: "youtube",
        tag: "YouTube Demo"
    },
    {
        id: "yt-2",
        title: "Generative AI Platform Architecture & Demo",
        src: "https://www.youtube.com/embed/HTNdy1MEwfM?si=ZVeAYeO6_GVMTD43",
        type: "youtube",
        tag: "YouTube Demo"
    },
    {
        id: "yt-3",
        title: "Machine Learning Model & Analytics Engine",
        src: "https://www.youtube.com/embed/hnEGT6SxBo0?si=46qca1XRX5wO2N4O",
        type: "youtube",
        tag: "YouTube Demo"
    },
    {
        id: "yt-4",
        title: "Enterprise AI Agent & Automation Demo",
        src: "https://www.youtube.com/embed/kJXiryL2I-4?si=x-pfJLvdKVJQPv5S",
        type: "youtube",
        tag: "YouTube Demo"
    },
];

const linkedinPosts = [
    {
        id: "li-1",
        title: "AI Development Update & Post",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7479408561949720576?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-2",
        title: "Multimodal LLM & Tech Highlight",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7477622213563551745?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-3",
        title: "IIT Roorkee i-HUB Project Showcase",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7476638593818451969?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-4",
        title: "GenAI & Data Engineering Insights",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7473258213853839360?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-5",
        title: "AI Agent Engineering & Workflow",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7471076887281451008?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-6",
        title: "Handshake LLM Specialist Project Update",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7468196938115428353?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-7",
        title: "Enterprise AI & Cloud Integration",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7465304635537489920?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-8",
        title: "Python ML Algorithm Performance Analysis",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7462786932008271872?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-9",
        title: "Hackathon Winner Announcement & Presentation",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7459106582207938561?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
    {
        id: "li-10",
        title: "Data Analytics & Machine Learning Post",
        src: "https://www.linkedin.com/embed/feed/update/urn:li:ugcPost:7454054999824830465?collapsed=1",
        type: "linkedin",
        tag: "LinkedIn Post"
    },
];

export const VideoLibrary = () => {
    const [activeFilter, setActiveFilter] = useState<"all" | "youtube" | "linkedin">("all");

    const filteredItems = 
        activeFilter === "youtube" ? youtubeVideos :
        activeFilter === "linkedin" ? linkedinPosts :
        [...youtubeVideos, ...linkedinPosts];

    return (
        <SectionWrapper id="video-library">
            <div className="text-center mb-12">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20 inline-flex items-center gap-1.5">
                    <Video className="w-3.5 h-3.5" /> Video & Media Library
                </span>
                <h2 className="text-4xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">Video Library</h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-base">
                    Explore featured YouTube technical demos, live system walkthroughs, and embedded LinkedIn video posts.
                </p>

                {/* Filter Tabs */}
                <div className="flex flex-wrap justify-center gap-3 mt-8">
                    <button
                        onClick={() => setActiveFilter("all")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            activeFilter === "all"
                                ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg shadow-blue-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Sparkles className="w-4 h-4" /> All Media ({youtubeVideos.length + linkedinPosts.length})
                    </button>
                    <button
                        onClick={() => setActiveFilter("youtube")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            activeFilter === "youtube"
                                ? "bg-red-600 text-white shadow-lg shadow-red-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Youtube className="w-4 h-4 text-red-400" /> YouTube Demos ({youtubeVideos.length})
                    </button>
                    <button
                        onClick={() => setActiveFilter("linkedin")}
                        className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 flex items-center gap-1.5 ${
                            activeFilter === "linkedin"
                                ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 scale-105"
                                : "bg-black/5 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-black/10 dark:hover:bg-white/20"
                        }`}
                    >
                        <Linkedin className="w-4 h-4 text-blue-400" /> LinkedIn Updates ({linkedinPosts.length})
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <AnimatePresence mode="popLayout">
                    {filteredItems.map((item, index) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.35, delay: index * 0.04 }}
                        >
                            <GlassCard className="p-4 flex flex-col h-full overflow-hidden hover:shadow-2xl transition-all duration-300">
                                <div className="flex items-center justify-between mb-3 px-1">
                                    <div className="flex items-center gap-2">
                                        {item.type === "youtube" ? (
                                            <span className="p-1.5 bg-red-500/10 text-red-500 rounded-lg">
                                                <Youtube className="w-4 h-4" />
                                            </span>
                                        ) : (
                                            <span className="p-1.5 bg-blue-500/10 text-blue-500 rounded-lg">
                                                <Linkedin className="w-4 h-4" />
                                            </span>
                                        )}
                                        <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white line-clamp-1">
                                            {item.title}
                                        </h3>
                                    </div>
                                    <span className="text-[10px] font-bold uppercase tracking-wider text-primary-start dark:text-accent bg-primary-start/10 border border-primary-start/20 px-2 py-0.5 rounded">
                                        {item.tag}
                                    </span>
                                </div>

                                {/* Embedded Iframe Frame Container */}
                                <div className="w-full flex-1 rounded-xl overflow-hidden bg-black/10 dark:bg-white/5 border border-black/10 dark:border-white/10 min-h-[340px] sm:min-h-[480px]">
                                    <iframe
                                        src={item.src}
                                        title={item.title}
                                        className="w-full h-full min-h-[340px] sm:min-h-[480px] border-0"
                                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                                        allowFullScreen
                                    />
                                </div>

                                <div className="mt-3 flex justify-end">
                                    <a
                                        href={item.src}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-xs text-primary-start hover:underline flex items-center gap-1 font-semibold"
                                    >
                                        Open Source Link <ExternalLink className="w-3.5 h-3.5" />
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
