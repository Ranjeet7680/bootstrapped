"use client";

import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

const WELCOME_PHRASES = [
    { text: "welcome My Portfolio", code: "EN", dir: "ltr" },
    { text: "स्वागत है, मेरा पोर्टफोलियो", code: "HI", dir: "ltr" },
    { text: "स्वागतम्, मम विभागः।", code: "SA", dir: "ltr" },
    { text: "স্বাগতম, আমার পোর্ট ফোলিও", code: "BN", dir: "ltr" },
    { text: "استقبال ہے، میرا پورٹ فولیو", code: "UR", dir: "rtl" }
];

export const LoadingScreen = () => {
    const [isLoading, setIsLoading] = useState(true);
    const [progress, setProgress] = useState(0);
    const [phraseIndex, setPhraseIndex] = useState(0);

    useEffect(() => {
        if (isLoading) {
            document.body.style.overflow = "hidden";
            document.body.style.touchAction = "none";
        }

        const duration = 5000; // 5 seconds total (1 second per phrase)
        const intervalTime = 25;
        const steps = duration / intervalTime;
        let currentStep = 0;

        const timer = setInterval(() => {
            currentStep++;
            const elapsedMs = currentStep * intervalTime;
            const newProgress = Math.min(Math.round((currentStep / steps) * 100), 100);
            setProgress(newProgress);

            // Change phrase every 1 second (1000ms)
            const nextPhraseIndex = Math.min(
                Math.floor(elapsedMs / 1000),
                WELCOME_PHRASES.length - 1
            );
            setPhraseIndex(nextPhraseIndex);

            if (currentStep >= steps) {
                clearInterval(timer);
                setTimeout(() => setIsLoading(false), 400);
            }
        }, intervalTime);

        return () => {
            clearInterval(timer);
            document.body.style.overflow = "unset";
            document.body.style.touchAction = "auto";
        };
    }, [isLoading]);

    const currentPhrase = WELCOME_PHRASES[phraseIndex];

    return (
        <AnimatePresence>
            {isLoading && (
                <motion.div
                    initial={{ opacity: 1 }}
                    exit={{ 
                        opacity: 0, 
                        y: -30, 
                        scale: 0.98, 
                        filter: "blur(10px)",
                        transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } 
                    }}
                    className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#050505] overflow-hidden select-none touch-none overscroll-none transform-gpu"
                >
                    {/* Background Noise & Grid Overlay */}
                    <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }} />
                    <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:30px_30px] sm:bg-[size:40px_40px] pointer-events-none" />

                    {/* Central Glowing Orbs - Mobile Optimized Sizes */}
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[70vw] h-[70vw] sm:w-[45vw] sm:h-[45vw] max-w-[550px] max-h-[550px] bg-indigo-600/10 rounded-full blur-[90px] sm:blur-[120px] pointer-events-none transform-gpu" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[40vw] h-[40vw] sm:w-[25vw] sm:h-[25vw] max-w-[320px] max-h-[320px] bg-cyan-500/15 rounded-full blur-[60px] sm:blur-[90px] pointer-events-none transform-gpu" />

                    {/* Main Content Container */}
                    <div className="relative z-10 flex flex-col items-center px-4 w-full max-w-lg">
                        {/* Core Circular Progress Animation - Responsive Scale */}
                        <div className="relative w-32 h-32 sm:w-40 sm:h-40 mb-6 sm:mb-8 flex items-center justify-center transform-gpu">
                            {/* Outer rotating dashed ring */}
                            <motion.svg
                                className="absolute inset-0 w-full h-full drop-shadow-[0_0_12px_rgba(79,70,229,0.35)] will-change-transform"
                                viewBox="0 0 100 100"
                                animate={{ rotate: 360 }}
                                transition={{ duration: 10, ease: "linear", repeat: Infinity }}
                            >
                                <circle
                                    cx="50"
                                    cy="50"
                                    r="48"
                                    fill="none"
                                    stroke="url(#gradient-outer)"
                                    strokeWidth="1.2"
                                    strokeDasharray="4 8"
                                    className="opacity-60"
                                />
                                <defs>
                                    <linearGradient id="gradient-outer" x1="0%" y1="0%" x2="100%" y2="100%">
                                        <stop offset="0%" stopColor="#4F46E5" />
                                        <stop offset="100%" stopColor="#22D3EE" />
                                    </linearGradient>
                                </defs>
                            </motion.svg>

                            {/* Inner solid progress ring */}
                            <svg className="absolute w-28 h-28 sm:w-32 sm:h-32 -rotate-90 drop-shadow-[0_0_18px_rgba(34,211,238,0.45)]" viewBox="0 0 100 100">
                                <circle
                                    cx="50" cy="50" r="46"
                                    fill="none"
                                    stroke="rgba(255,255,255,0.06)"
                                    strokeWidth="2.5"
                                />
                                <motion.circle
                                    cx="50" cy="50" r="46"
                                    fill="none"
                                    stroke="url(#gradient-inner)"
                                    strokeWidth="3.5"
                                    strokeLinecap="round"
                                    strokeDasharray="289"
                                    strokeDashoffset={289 - (289 * progress) / 100}
                                    transition={{ duration: 0.1, ease: "linear" }}
                                />
                                <defs>
                                    <linearGradient id="gradient-inner" x1="100%" y1="0%" x2="0%" y2="100%">
                                        <stop offset="0%" stopColor="#22D3EE" />
                                        <stop offset="50%" stopColor="#6366F1" />
                                        <stop offset="100%" stopColor="#A855F7" />
                                    </linearGradient>
                                </defs>
                            </svg>

                            {/* Center Text (Progress %) */}
                            <div className="absolute flex flex-col items-center justify-center">
                                <span className="text-2xl sm:text-3xl font-light font-mono text-white tracking-tighter drop-shadow-sm">
                                    {progress}<span className="text-xs text-cyan-400 font-bold ml-0.5">%</span>
                                </span>
                            </div>
                        </div>

                        {/* Dynamic Multi-Language Welcome Badge - Mobile Scaled */}
                        <div className="h-10 sm:h-12 mb-4 flex items-center justify-center w-full">
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={phraseIndex}
                                    initial={{ opacity: 0, y: 10, scale: 0.95, filter: "blur(4px)" }}
                                    animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                                    exit={{ opacity: 0, y: -10, scale: 0.95, filter: "blur(4px)" }}
                                    transition={{ duration: 0.3, ease: "easeOut" }}
                                    className="flex items-center justify-center gap-2 sm:gap-2.5 px-3.5 sm:px-5 py-1.5 sm:py-2 rounded-full bg-white/[0.04] border border-cyan-500/20 backdrop-blur-md shadow-[0_0_20px_rgba(34,211,238,0.12)] max-w-[92vw] shrink-0"
                                >
                                    <span className="w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full bg-cyan-400 animate-ping shrink-0" />
                                    <span 
                                        className="text-xs sm:text-sm md:text-base font-medium tracking-wide text-cyan-100 font-sans truncate"
                                        dir={currentPhrase.dir}
                                    >
                                        {currentPhrase.text}
                                    </span>
                                    <span className="text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-widest px-1.5 sm:px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-400/30 shrink-0">
                                        {currentPhrase.code}
                                    </span>
                                </motion.div>
                            </AnimatePresence>
                        </div>

                        {/* Name and Subtitle - Mobile Typography */}
                        <div className="text-center overflow-hidden w-full">
                            <motion.h1
                                initial={{ y: 25, opacity: 0 }}
                                animate={{ y: 0, opacity: 1 }}
                                transition={{ duration: 0.7, ease: "easeOut" }}
                                className="text-2xl sm:text-3xl md:text-4xl font-bold font-heading text-white tracking-widest uppercase mb-2 sm:mb-3 drop-shadow-lg"
                            >
                                Ranjeet Kumar
                            </motion.h1>
                            
                            {/* Animated Loading Subtitle */}
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.3, duration: 0.8 }}
                                className="flex items-center justify-center gap-2 sm:gap-3"
                            >
                                <span className="h-[1.5px] w-5 sm:w-8 bg-gradient-to-r from-transparent to-cyan-400/70" />
                                <p className="text-cyan-300/80 font-mono text-[10px] sm:text-xs md:text-sm tracking-[0.2em] sm:tracking-[0.3em] uppercase whitespace-nowrap">
                                    Initializing Environment
                                </p>
                                <span className="h-[1.5px] w-5 sm:w-8 bg-gradient-to-l from-transparent to-cyan-400/70" />
                            </motion.div>
                        </div>
                    </div>

                    {/* Bottom Status Bar - Mobile Responsive & Safe Area Spacing */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.7, duration: 0.7 }}
                        className="absolute bottom-4 sm:bottom-8 left-0 right-0 flex justify-between px-4 sm:px-8 md:px-16 items-center text-[9px] sm:text-[10px] md:text-xs font-mono text-gray-500 uppercase tracking-widest"
                    >
                        <span>System Check: <span className="text-emerald-400 font-semibold">OK</span></span>
                        <span className="hidden sm:inline-block text-gray-400">AI Engine v2.0</span>
                        <span className="text-cyan-400/90 font-semibold">Loading... {progress}%</span>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
