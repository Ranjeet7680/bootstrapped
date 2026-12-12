"use client";

import { motion } from "framer-motion";
import React from "react";
import { cn } from "@/lib/utils";

interface SectionWrapperProps {
    id?: string;
    className?: string;
    children: React.ReactNode;
    delay?: number;
}

export const SectionWrapper = ({ id, className, children, delay = 0 }: SectionWrapperProps) => {
    return (
        <section id={id} className={cn("py-14 sm:py-20 scroll-mt-20 md:scroll-mt-24 relative z-10 overflow-x-clip", className)}>
            <div
                aria-hidden="true"
                className="pointer-events-none absolute top-0 left-1/2 -translate-x-1/2 w-2/3 max-w-2xl h-px bg-gradient-to-r from-transparent via-indigo-500/25 dark:via-cyan-400/20 to-transparent"
            />
            <div className="container mx-auto px-4 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 22, scale: 0.99 }}
                    whileInView={{ opacity: 1, y: 0, scale: 1 }}
                    viewport={{ once: true, amount: 0.06 }}
                    transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
                >
                    {children}
                </motion.div>
            </div>
        </section>
    );
};
