"use client";

import { motion } from "framer-motion";
import { Briefcase, Calendar } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData } from "@/data/portfolio";

export const Experience = () => {
    const { experiences } = portfolioData;

    return (
        <SectionWrapper id="experience">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Career History
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    Experience
                </h2>
                <p className="text-gray-600 dark:text-gray-400 text-sm sm:text-base">
                    My professional journey in AI/ML, LLM evaluation, and software engineering.
                </p>
            </div>

            <div className="relative max-w-4xl mx-auto">
                <div className="absolute left-[15px] md:left-1/2 top-0 bottom-0 w-[2px] bg-black/10 dark:bg-white/10" />

                <div className="space-y-8 sm:space-y-12">
                    {experiences.map((exp, index) => (
                        <motion.div
                            key={exp.id}
                            initial={{ opacity: 0, y: 18 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true, amount: 0.1 }}
                            transition={{ duration: 0.45, delay: Math.min(index * 0.08, 0.25), ease: [0.22, 1, 0.36, 1] }}
                            className={`relative flex flex-col md:flex-row gap-6 md:gap-8 ${
                                index % 2 === 0 ? "md:flex-row-reverse" : ""
                            }`}
                        >
                            <div className="absolute left-0 md:left-1/2 w-8 h-8 md:w-10 md:h-10 -translate-x-0 md:-translate-x-1/2 bg-white dark:bg-black rounded-full border-4 border-primary-start z-10 flex items-center justify-center shadow-lg">
                                <div className="w-2 h-2 bg-primary-start rounded-full" />
                            </div>

                            <div className="hidden md:block flex-1" />

                            <div className="flex-1 pl-10 sm:pl-12 md:pl-0">
                                <GlassCard className="p-5 sm:p-6 relative">
                                    <div className="md:hidden absolute left-[-25px] sm:left-[-33px] top-4 w-6 sm:w-8 h-[2px] bg-black/10 dark:bg-white/10" />

                                    <div className="flex items-center gap-2 text-primary-start mb-2">
                                        <Briefcase className="w-4 h-4 shrink-0" />
                                        <span className="font-semibold text-sm">{exp.company}</span>
                                    </div>
                                    <h3 className="text-lg sm:text-xl font-bold text-gray-900 dark:text-white mb-1">
                                        {exp.role}
                                    </h3>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-gray-500 dark:text-gray-400 text-xs mb-4">
                                        <div className="flex items-center gap-1">
                                            <Calendar className="w-3 h-3 text-primary-start shrink-0" />
                                            <span>{exp.period}</span>
                                        </div>
                                        {exp.location && <span className="text-accent">{exp.location}</span>}
                                    </div>
                                    <p className="text-gray-700 dark:text-gray-300 text-sm leading-relaxed mb-4">
                                        {exp.description}
                                    </p>
                                    {exp.achievements.length > 0 && (
                                        <ul className="space-y-2">
                                            {exp.achievements.map((achievement) => (
                                                <li
                                                    key={achievement}
                                                    className="text-gray-600 dark:text-gray-400 text-xs flex items-start gap-2"
                                                >
                                                    <span className="text-primary-start mt-0.5">•</span>
                                                    <span>{achievement}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    )}
                                    {exp.certificateId && (
                                        <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5">
                                            <span className="text-xs text-gray-500 dark:text-gray-400">
                                                Certificate ID:{" "}
                                                <span className="font-mono text-primary-start">{exp.certificateId}</span>
                                            </span>
                                        </div>
                                    )}
                                </GlassCard>
                            </div>
                        </motion.div>
                    ))}
                </div>
            </div>
        </SectionWrapper>
    );
};
