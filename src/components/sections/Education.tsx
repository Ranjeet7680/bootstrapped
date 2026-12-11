"use client";

import { motion } from "framer-motion";
import { Award, GraduationCap } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData } from "@/data/portfolio";

export const Education = () => {
    const { education } = portfolioData;

    return (
        <SectionWrapper id="education">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Academics
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    Education
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    Academic background, specialized fellowships, and technical certifications.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 max-w-5xl mx-auto">
                {education.map((edu, index) => (
                    <motion.div
                        key={edu.id}
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: index * 0.08 }}
                    >
                        <GlassCard className="h-full p-6 sm:p-8 border-l-4 border-l-primary-start flex flex-col justify-between">
                            <div>
                                <div className="flex flex-wrap items-start justify-between gap-2 mb-4">
                                    <div className="p-3 bg-black/5 dark:bg-white/5 rounded-full">
                                        <GraduationCap className="w-6 h-6 text-primary-start" />
                                    </div>
                                    <span className="text-xs sm:text-sm font-mono text-gray-600 dark:text-gray-400 bg-black/5 dark:bg-black/30 px-3 py-1 rounded-full border border-black/5 dark:border-white/5">
                                        {edu.year}
                                    </span>
                                </div>

                                <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1">
                                    {edu.degree}
                                </h3>
                                <p className="text-accent text-sm font-medium mb-4">{edu.institution}</p>

                                <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-5">
                                    {edu.description}
                                </p>
                            </div>

                            {edu.grade && (
                                <div className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200 bg-black/5 dark:bg-white/5 p-3 rounded-lg">
                                    <Award className="w-4 h-4 text-yellow-500 shrink-0" />
                                    <span className="font-medium">{edu.grade}</span>
                                </div>
                            )}
                        </GlassCard>
                    </motion.div>
                ))}
            </div>
        </SectionWrapper>
    );
};
