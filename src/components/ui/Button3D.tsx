// @ts-nocheck
"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/utils";
import React from "react";

interface Button3DProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: "primary" | "outline" | "ghost";
    children: React.ReactNode;
}

export const Button3D = ({
    className,
    variant = "primary",
    children,
    ...props
}: Button3DProps) => {
    const variants = {
        primary: "bg-gradient-to-r from-primary-start via-indigo-600 to-primary-end text-white shadow-lg shadow-primary-start/25 hover:shadow-primary-start/40 border border-white/20",
        outline: "bg-white/10 dark:bg-white/5 backdrop-blur-md border border-primary-start/60 text-primary-start dark:text-accent hover:bg-primary-start/15 hover:border-primary-start shadow-sm",
        ghost: "bg-transparent text-gray-700 dark:text-gray-200 hover:bg-black/5 dark:hover:bg-white/10 border border-transparent",
    };

    return (
        <motion.button
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.96, y: 1 }}
            transition={{ type: "spring", stiffness: 400, damping: 25 }}
            className={cn(
                "relative px-6 py-3 rounded-xl font-semibold transition-all duration-200 overflow-hidden group",
                "flex items-center justify-center gap-2 text-sm sm:text-base",
                variants[variant],
                className
            )}
            {...props}
        >
            {/* Shimmer Light Sweep */}
            <span className="absolute top-0 left-[-100%] w-[50%] h-full bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-[-25deg] group-hover:left-[200%] transition-all duration-1000 ease-in-out pointer-events-none" />

            {/* Glowing Backdrop */}
            {variant === "primary" && (
                <span className="absolute inset-0 rounded-xl bg-gradient-to-r from-primary-start to-accent opacity-0 group-hover:opacity-40 blur-lg transition-opacity duration-300 pointer-events-none" />
            )}

            <span className="relative z-10 flex items-center gap-2 font-medium tracking-wide">{children}</span>
        </motion.button>
    );
};
