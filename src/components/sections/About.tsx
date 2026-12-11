"use client";

import { Code, Cpu, Globe, Languages } from "lucide-react";
import { GlassCard } from "@/components/ui/GlassCard";
import { SectionWrapper } from "@/components/ui/SectionWrapper";
import { portfolioData, StatItem } from "@/data/portfolio";

const statIcons: Record<StatItem["icon"], typeof Globe> = {
    globe: Globe,
    code: Code,
    cpu: Cpu,
};

export const About = () => {
    const { about } = portfolioData;

    return (
        <SectionWrapper id="about">
            <div className="text-center mb-12 sm:mb-16">
                <span className="text-xs font-semibold uppercase tracking-widest text-primary-start dark:text-accent bg-primary-start/10 px-3 py-1 rounded-full border border-primary-start/20">
                    Background
                </span>
                <h2 className="text-3xl sm:text-5xl font-bold font-heading mt-3 mb-4 text-gray-900 dark:text-white">
                    About Me
                </h2>
                <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto text-sm sm:text-base">
                    {about.subtitle}
                </p>
            </div>

            <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-stretch">
                <GlassCard className="h-full flex flex-col justify-between">
                    <div>
                        <h3 className="text-2xl font-semibold mb-4 text-gradient">My Journey</h3>
                        {about.paragraphs.map((paragraph, index) => (
                            <p key={index} className="text-gray-700 dark:text-gray-300 mb-5 leading-relaxed text-sm sm:text-base">
                                {paragraph}
                            </p>
                        ))}
                    </div>

                    <div className="pt-6 border-t border-black/5 dark:border-white/10">
                        <div className="flex items-center gap-2 mb-3 text-gray-900 dark:text-white font-semibold text-sm">
                            <Languages className="w-5 h-5 text-accent" />
                            <span>Languages</span>
                        </div>
                        <div className="flex flex-wrap gap-2.5">
                            {about.languages.map((lang) => (
                                <div
                                    key={lang.name}
                                    className="bg-black/5 dark:bg-white/5 border border-black/5 dark:border-white/10 rounded-lg px-3 py-1.5 text-xs"
                                >
                                    <span className="font-semibold text-gray-900 dark:text-white">{lang.name}: </span>
                                    <span className="text-gray-600 dark:text-gray-400">{lang.level}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </GlassCard>

                <div className="flex flex-col justify-between gap-6">
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        {about.stats.map((stat) => {
                            const Icon = statIcons[stat.icon];
                            return (
                                <GlassCard key={stat.label} className="flex flex-col items-center justify-center text-center py-6">
                                    <Icon className="w-7 h-7 text-accent mb-3" />
                                    <h4 className="text-2xl font-bold text-gray-900 dark:text-white mb-1">{stat.value}</h4>
                                    <p className="text-gray-600 dark:text-gray-400 text-xs font-medium">{stat.label}</p>
                                </GlassCard>
                            );
                        })}
                    </div>

                    <GlassCard className="p-6 flex-1 flex flex-col justify-center">
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-2">My Philosophy</h4>
                        <p className="text-gray-600 dark:text-gray-400 italic text-sm sm:text-base leading-relaxed">
                            “{about.philosophy}”
                        </p>
                    </GlassCard>
                </div>
            </div>
        </SectionWrapper>
    );
};
