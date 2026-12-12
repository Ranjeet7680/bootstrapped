"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ChevronLeft, ChevronRight, Download, ExternalLink, Mail, MapPin, Phone } from "lucide-react";
import Image from "next/image";
import { useEffect, useState } from "react";
import { HeroShapes } from "@/components/canvas/HeroShapes";
import { Button3D } from "@/components/ui/Button3D";
import { useSettings } from "@/context/SettingsContext";
import { GreetingLanguage, portfolioData } from "@/data/portfolio";

const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
        opacity: 1,
        transition: { staggerChildren: 0.08, delayChildren: 0.05 },
    },
};

const itemVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
        opacity: 1,
        y: 0,
        transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] as const },
    },
};

export const Hero = () => {
    const { language } = useSettings();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);
    const [isPaused, setIsPaused] = useState(false);

    const { profile, greetings, topSkills, heroGallery } = portfolioData;
    const greeting = greetings[language as GreetingLanguage] ?? greetings.en;

    const goNext = () => setCurrentImageIndex((prev) => (prev + 1) % heroGallery.length);
    const goPrev = () => setCurrentImageIndex((prev) => (prev - 1 + heroGallery.length) % heroGallery.length);

    useEffect(() => {
        if (heroGallery.length <= 1 || isPaused) return;
        const interval = setInterval(() => {
            setCurrentImageIndex((prev) => (prev + 1) % heroGallery.length);
        }, 5000);
        return () => clearInterval(interval);
    }, [heroGallery.length, isPaused]);

    const currentImg = heroGallery[currentImageIndex];

    return (
        <section className="relative lg:min-h-[88vh] flex items-center justify-center overflow-x-clip pt-20 pb-14 sm:pt-24 sm:pb-16 md:py-28">
            <HeroShapes />

            <div className="hidden md:block absolute top-1/4 left-10 w-72 h-72 bg-blue-500/15 rounded-full blur-[120px] pointer-events-none" />
            <div className="hidden md:block absolute bottom-1/4 right-10 w-96 h-96 bg-purple-500/15 rounded-full blur-[140px] pointer-events-none" />

            <div className="container max-w-7xl relative z-10 mx-auto px-4 grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
                {/* Left Column: Staggered Introduction & CTAs */}
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="lg:col-span-7 text-center lg:text-left space-y-5 sm:space-y-6"
                >
                    <motion.div
                        variants={itemVariants}
                        className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-white/90 dark:bg-slate-900/90 border border-emerald-500/30 dark:border-emerald-400/25 shadow-md shadow-emerald-500/10 backdrop-blur-md"
                    >
                        <span className="relative flex h-2.5 w-2.5">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
                        </span>
                        <span className="text-xs font-semibold tracking-wide text-gray-800 dark:text-gray-200">
                            {profile.availabilityBadge}
                        </span>
                    </motion.div>

                    <motion.h1
                        variants={itemVariants}
                        className="text-4xl sm:text-5xl lg:text-7xl font-extrabold tracking-tight font-heading leading-[1.08] text-gray-900 dark:text-white"
                    >
                        {greeting}, I’m <br />
                        <span className="text-gradient">{profile.name}</span>
                    </motion.h1>

                    <motion.h2
                        variants={itemVariants}
                        className="text-base sm:text-xl lg:text-2xl font-medium text-gray-700 dark:text-gray-200"
                    >
                        {profile.roleHeadline}
                    </motion.h2>

                    <motion.p
                        variants={itemVariants}
                        className="text-sm sm:text-base lg:text-lg text-gray-600 dark:text-gray-300 max-w-xl mx-auto lg:mx-0 font-normal leading-relaxed"
                    >
                        {profile.summary}
                    </motion.p>

                    <motion.div
                        variants={itemVariants}
                        className="flex flex-wrap items-center justify-center lg:justify-start gap-2 pt-1"
                    >
                        {topSkills.map((skill) => (
                            <motion.span
                                key={skill}
                                whileHover={{ y: -2, scale: 1.05 }}
                                transition={{ type: "spring", stiffness: 400, damping: 24 }}
                                className="px-3.5 py-1 text-xs font-semibold rounded-full bg-white/75 dark:bg-white/5 border border-indigo-500/20 dark:border-white/10 text-gray-800 dark:text-gray-200 shadow-xs hover:border-primary-start/60 hover:text-primary-start dark:hover:text-accent hover:shadow-sm transition-colors cursor-default"
                            >
                                #{skill}
                            </motion.span>
                        ))}
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        className="flex flex-col sm:flex-row flex-wrap items-center justify-center lg:justify-start gap-2.5 sm:gap-4 text-xs font-medium text-gray-600 dark:text-gray-400 pt-1"
                    >
                        <a href={profile.phoneHref} className="flex items-center gap-1.5 hover:text-primary-start transition-colors">
                            <Phone className="w-3.5 h-3.5 text-primary-start shrink-0" /> {profile.phone}
                        </a>
                        <a href={`mailto:${profile.email}`} className="flex items-center gap-1.5 hover:text-primary-start transition-colors break-all">
                            <Mail className="w-3.5 h-3.5 text-primary-start shrink-0" /> {profile.email}
                        </a>
                        <span className="flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-primary-start shrink-0" /> {profile.locationShort}
                        </span>
                    </motion.div>

                    <motion.div
                        variants={itemVariants}
                        className="grid grid-cols-1 sm:flex sm:flex-wrap gap-3 sm:gap-4 justify-center lg:justify-start pt-2"
                    >
                        <Button3D
                            type="button"
                            variant="primary"
                            className="w-full sm:w-auto text-xs sm:text-sm px-5 py-3 bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 text-white font-bold shadow-lg shadow-blue-500/25 hover:shadow-blue-500/40 border border-white/20"
                            onClick={() => document.getElementById("projects")?.scrollIntoView({ behavior: "smooth" })}
                        >
                            Explore Projects <ArrowRight className="w-4 h-4 ml-1" />
                        </Button3D>

                        <a
                            href={profile.featuredAppUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex"
                        >
                            <Button3D
                                type="button"
                                variant="primary"
                                className="w-full sm:w-auto text-xs sm:text-sm px-5 py-3 bg-gradient-to-r from-cyan-500 via-teal-600 to-emerald-600 text-white font-bold shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 border border-white/20"
                            >
                                {profile.featuredAppLabel} <ExternalLink className="w-4 h-4 ml-1 text-white" />
                            </Button3D>
                        </a>

                        <a
                            href={profile.resumeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full sm:w-auto inline-flex"
                        >
                            <Button3D
                                type="button"
                                variant="outline"
                                className="w-full sm:w-auto text-xs sm:text-sm px-5 py-3 font-bold"
                            >
                                Download Resume <Download className="w-4 h-4 ml-1" />
                            </Button3D>
                        </a>
                    </motion.div>
                </motion.div>

                {/* Right Column: Interactive Portrait Gallery with Swipe Support */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.96, y: 16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
                    className="lg:col-span-5 flex justify-center relative mt-2 lg:mt-0 pb-6"
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                >
                    <div className="relative w-full max-w-md sm:max-w-lg aspect-[4/3] sm:aspect-[16/10]">
                        {/* Layered Animated Aurora Halo */}
                        <div className="hidden sm:block absolute -inset-5 bg-gradient-to-tr from-blue-500/45 via-indigo-500/35 to-cyan-400/40 rounded-3xl blur-2xl animate-float-slow pointer-events-none" />
                        <div className="hidden sm:block absolute -inset-4 bg-gradient-to-bl from-purple-500/35 via-pink-500/30 to-transparent rounded-3xl blur-2xl animate-float-slow-reverse pointer-events-none" />

                        <motion.div
                            drag="x"
                            dragConstraints={{ left: 0, right: 0 }}
                            dragElastic={0.18}
                            onDragEnd={(_event, info) => {
                                if (info.offset.x < -50) goNext();
                                else if (info.offset.x > 50) goPrev();
                            }}
                            animate={{ y: [0, -5, 0] }}
                            transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                            className="relative z-10 w-full h-full rounded-2xl sm:rounded-3xl p-[2px] bg-gradient-to-br from-blue-500/60 via-purple-500/50 to-cyan-400/60 shadow-2xl shadow-indigo-500/20 group cursor-grab active:cursor-grabbing touch-pan-y"
                        >
                            <div className="relative w-full h-full rounded-[14px] sm:rounded-[22px] overflow-hidden bg-slate-900/60 backdrop-blur-md">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentImageIndex}
                                    initial={{ opacity: 0, scale: 1.04 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.98 }}
                                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                                    className="relative w-full h-full"
                                >
                                    <Image
                                        src={currentImg.src}
                                        alt={`${currentImg.title} - ${currentImg.subtitle}`}
                                        fill
                                        className="object-cover group-hover:scale-105 transition-transform duration-700 ease-out select-none pointer-events-none"
                                        priority
                                    />
                                </motion.div>
                            </AnimatePresence>

                            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/15 to-transparent" />

                            <div className="absolute bottom-3.5 left-4 right-24 z-20">
                                <p className="text-white font-bold text-sm sm:text-lg line-clamp-1">{currentImg.title}</p>
                                <p className="text-cyan-200/90 text-xs font-medium line-clamp-1">{currentImg.subtitle}</p>
                            </div>

                            <div className="absolute bottom-3.5 right-3.5 z-30 flex items-center gap-1.5">
                                <button
                                    type="button"
                                    onClick={goPrev}
                                    className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-black/50 hover:bg-black/75 text-white rounded-lg backdrop-blur-md transition-colors active:scale-95"
                                    aria-label="Previous photo"
                                    title="Previous photo"
                                >
                                    <ChevronLeft className="w-4 h-4" />
                                </button>
                                <button
                                    type="button"
                                    onClick={goNext}
                                    className="min-w-[36px] min-h-[36px] flex items-center justify-center bg-black/50 hover:bg-black/75 text-white rounded-lg backdrop-blur-md transition-colors active:scale-95"
                                    aria-label="Next photo"
                                    title="Next photo"
                                >
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>

                            {/* Auto-advance slide progress bar */}
                            {heroGallery.length > 1 && !isPaused && (
                                <motion.div
                                    key={`progress-${currentImageIndex}`}
                                    initial={{ scaleX: 0 }}
                                    animate={{ scaleX: 1 }}
                                    transition={{ duration: 5, ease: "linear" }}
                                    className="absolute bottom-0 left-0 right-0 h-[3px] bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 origin-left z-30"
                                />
                            )}
                            </div>
                        </motion.div>

                        <div className="absolute -bottom-7 left-1/2 -translate-x-1/2 z-30 flex items-center gap-2">
                            {heroGallery.map((img, idx) => (
                                <button
                                    key={img.src}
                                    type="button"
                                    aria-label={`Show photo ${idx + 1}: ${img.title}`}
                                    onClick={() => setCurrentImageIndex(idx)}
                                    className="py-2 px-0.5 flex items-center"
                                >
                                    <span
                                        className={`block h-2 rounded-full transition-all duration-300 ${
                                            idx === currentImageIndex ? "w-7 bg-primary-start" : "w-2 bg-gray-400/50"
                                        }`}
                                    />
                                </button>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </section>
    );
};
