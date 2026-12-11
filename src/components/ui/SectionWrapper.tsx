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
            <div className="container mx-auto px-4 max-w-7xl">
                <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.06 }}
                    transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}
                >
                    {children}
                </motion.div>
            </div>
        </section>
    );
};
