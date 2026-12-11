"use client";

import { motion } from "framer-motion";
import { Code2, Cpu, Layers, Sparkles, Wrench } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData, SkillGroup } from "@/data/portfolio";

const skillIcons: Record<SkillGroup["icon"], typeof Code2> = {
    code: Code2,
    cpu: Cpu,
    sparkles: Sparkles,
    wrench: Wrench,
    layers: Layers,
};

const accentStyles: Record<SkillGroup["accent"], { badge: string; pillHover: string }> = {
    rose: {
        badge: "from-rose-500/20 to-pink-500/20 text-rose-600 dark:text-rose-400 border-rose-500/30",
        pillHover: "hover:border-rose-500/50 hover:text-rose-500 dark:hover:text-rose-400",
    },
    blue: {
        badge: "from-blue-500/20 to-indigo-500/20 text-blue-600 dark:text-blue-400 border-blue-500/30",
        pillHover: "hover:border-blue-500/50 hover:text-blue-500 dark:hover:text-blue-400",
    },
    purple: {
        badge: "from-purple-500/20 to-cyan-500/20 text-purple-600 dark:text-purple-400 border-purple-500/30",
        pillHover: "hover:border-purple-500/50 hover:text-purple-500 dark:hover:text-purple-400",
    },
    amber: {
        badge: "from-amber-500/20 to-orange-500/20 text-amber-600 dark:text-amber-400 border-amber-500/30",
        pillHover: "hover:border-amber-500/50 hover:text-amber-500 dark:hover:text-amber-400",
    },
    emerald: {
        badge: "from-emerald-500/20 to-teal-500/20 text-emerald-600 dark:text-emerald-400 border-emerald-500/30",
        pillHover: "hover:border-emerald-500/50 hover:text-emerald-500 dark:hover:text-emerald-400",
    },
};

export const Skills = () => {
    const { skills } = portfolioData;

    return (
        <SectionWrapper id="skills">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Capabilities & Tools
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    Technical Expertise
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
                    A versatile technical stack spanning AI/ML engineering, Generative AI agent architectures, software design, and data analytics.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {skills.map((skillGroup, index) => {
                    const IconComponent = skillIcons[skillGroup.icon];
                    const style = accentStyles[skillGroup.accent];
                    return (
                        <motion.div
                            key={skillGroup.category}
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: index * 0.06, duration: 0.45 }}
                        >
                            <GlassCard className="h-full p-6 flex flex-col justify-between group hover:shadow-2xl transition-all duration-300">
                                <div>
                                    <div className="flex items-center gap-3 mb-6 pb-4 border-b border-black/5 dark:border-white/10">
                                        <div className={`p-2.5 rounded-xl bg-gradient-to-br ${style.badge} border`}>
                                            <IconComponent className="w-5 h-5" />
                                        </div>
                                        <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                                            {skillGroup.category}
                                        </h3>
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {skillGroup.items.map((skill) => (
                                            <motion.span
                                                key={skill}
                                                whileHover={{ scale: 1.04, y: -1 }}
                                                className={`px-3 py-1.5 text-xs font-medium rounded-xl bg-black/5 dark:bg-white/5 border border-black/10 dark:border-white/10 text-gray-800 dark:text-gray-200 transition-all duration-200 cursor-default ${style.pillHover}`}
                                            >
                                                {skill}
                                            </motion.span>
                                        ))}
                                    </div>
                                </div>
                            </GlassCard>
                        </motion.div>
                    );
                })}
            </div>
        </SectionWrapper>
    );
};
