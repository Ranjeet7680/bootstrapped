"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Calendar, ExternalLink, Github, PlayCircle, Sparkles } from "lucide-react";
import Image from "next/image";
import { useState } from "react";
import { Button3D } from "@/components/ui/Button3D";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData, ProjectCategory } from "@/data/portfolio";

export const Projects = () => {
    const [filter, setFilter] = useState<"All" | ProjectCategory>("All");

    const { projectCategories, projects } = portfolioData;
    const filteredProjects = projects.filter((project) => filter === "All" || project.category === filter);

    return (
        <SectionWrapper id="projects">
            <div className="text-center mb-12">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Featured Innovations
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    Selected Projects
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
                    Explore hands-on machine learning systems, computer vision drone pipelines, Generative AI models, and data analytics platforms.
                </p>

                <div className="flex justify-center gap-2 sm:gap-3 mt-8 flex-wrap">
                    {projectCategories.map((cat) => {
                        const isActive = filter === cat;
                        return (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setFilter(cat)}
                                className={`relative px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold transition-colors duration-300 ${
                                    isActive
                                        ? "text-white"
                                        : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white bg-black/5 dark:bg-white/5"
                                }`}
                            >
                                {isActive && (
                                    <motion.div
                                        layoutId="activeCategory"
                                        className="absolute inset-0 bg-gradient-to-r from-primary-start to-primary-end rounded-full shadow-lg shadow-primary-start/30"
                                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                                    />
                                )}
                                <span className="relative z-10">{cat}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <motion.div layout className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                <AnimatePresence mode="popLayout">
                    {filteredProjects.map((project) => (
                        <motion.div
                            layout
                            initial={{ opacity: 0, scale: 0.95, y: 16 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 16 }}
                            transition={{ duration: 0.35 }}
                            key={project.id}
                        >
                            <GlassCard className="h-full flex flex-col group p-5 sm:p-6 hover:shadow-2xl transition-all duration-300">
                                <div className="h-48 sm:h-52 w-full bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-xl mb-5 overflow-hidden relative border border-black/10 dark:border-white/10">
                                    {project.image ? (
                                        <Image
                                            src={encodeURI(project.image)}
                                            alt={project.title}
                                            fill
                                            className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[radial-gradient(circle_at_top_right,rgba(99,102,241,0.35),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(34,211,238,0.22),transparent_55%)]">
                                            <div className="p-3 rounded-2xl bg-white/10 border border-white/15 mb-3 text-cyan-300">
                                                <Sparkles className="w-6 h-6" />
                                            </div>
                                            <p className="text-sm font-bold text-white/95 line-clamp-2">
                                                {project.title}
                                            </p>
                                        </div>
                                    )}
                                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent opacity-65 group-hover:opacity-45 transition-opacity" />

                                    <div className="absolute top-3 left-3 z-10 flex gap-2">
                                        <span className="text-[10px] font-bold tracking-wider uppercase bg-slate-900/85 text-accent backdrop-blur-md px-2.5 py-1 rounded-md border border-accent/30">
                                            {project.category}
                                        </span>
                                    </div>
                                    {project.date && (
                                        <div className="absolute bottom-3 left-3 z-10 flex items-center gap-1 text-[11px] font-mono text-gray-200 bg-black/65 backdrop-blur-md px-2.5 py-1 rounded-md">
                                            <Calendar className="w-3 h-3 text-primary-start" />
                                            <span>{project.date}</span>
                                        </div>
                                    )}
                                </div>

                                <div className="flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-lg sm:text-xl font-bold mb-2.5 text-gray-900 dark:text-white group-hover:text-primary-start dark:group-hover:text-accent transition-colors">
                                            {project.title}
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-300 text-xs sm:text-sm mb-5 leading-relaxed">
                                            {project.description}
                                        </p>
                                    </div>

                                    <div>
                                        <div className="flex flex-wrap gap-1.5 mb-5">
                                            {project.tags.map((tag) => (
                                                <span
                                                    key={tag}
                                                    className="text-[11px] font-medium text-primary-start dark:text-accent bg-primary-start/10 dark:bg-accent/10 border border-primary-start/20 dark:border-accent/20 px-2.5 py-1 rounded-md"
                                                >
                                                    {tag}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="flex flex-col gap-2">
                                            <div className="flex flex-wrap gap-2.5">
                                                {project.links.live && (
                                                    <a href={project.links.live} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-[130px]">
                                                        <Button3D type="button" variant="primary" className="w-full px-4 py-2 text-xs justify-center">
                                                            <ExternalLink className="w-3.5 h-3.5" /> Live Project
                                                        </Button3D>
                                                    </a>
                                                )}
                                                {project.links.demo && (
                                                    <a href={project.links.demo} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-[130px]">
                                                        <Button3D type="button" variant="primary" className="w-full px-4 py-2 text-xs justify-center">
                                                            <PlayCircle className="w-3.5 h-3.5" /> Watch Demo
                                                        </Button3D>
                                                    </a>
                                                )}
                                                {project.links.github && (
                                                    <a href={project.links.github} target="_blank" rel="noopener noreferrer" className="flex-1 min-w-[130px]">
                                                        <Button3D type="button" variant="outline" className="w-full px-4 py-2 text-xs justify-center">
                                                            <Github className="w-3.5 h-3.5" /> Source Code
                                                        </Button3D>
                                                    </a>
                                                )}
                                            </div>
                                            {project.links.extra && (
                                                <a href={project.links.extra} target="_blank" rel="noopener noreferrer" className="w-full">
                                                    <Button3D
                                                        type="button"
                                                        variant="ghost"
                                                        className="w-full py-1.5 text-xs justify-center border border-accent/30 text-accent hover:bg-accent/10"
                                                    >
                                                        <ExternalLink className="w-3.5 h-3.5" /> Open CVRP Demo
                                                    </Button3D>
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </motion.div>
        </SectionWrapper>
    );
};
