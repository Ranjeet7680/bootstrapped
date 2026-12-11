"use client";

import { motion, useMotionTemplate, useMotionValue, useSpring, useTransform } from "framer-motion";
import React, { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface GlassCardProps {
    children: React.ReactNode;
    className?: string;
    enableTilt?: boolean;
}

export const GlassCard = ({ children, className, enableTilt = true }: GlassCardProps) => {
    const ref = useRef<HTMLDivElement>(null);
    const [canHover, setCanHover] = useState(false);

    useEffect(() => {
        const mq = window.matchMedia("(hover: hover) and (pointer: fine)");
        const update = () => setCanHover(mq.matches);
        update();
        mq.addEventListener("change", update);
        return () => mq.removeEventListener("change", update);
    }, []);

    const x = useMotionValue(0);
    const y = useMotionValue(0);
    const mouseXPos = useMotionValue(0);
    const mouseYPos = useMotionValue(0);

    const mouseX = useSpring(x, { stiffness: 320, damping: 28 });
    const mouseY = useSpring(y, { stiffness: 320, damping: 28 });

    const rotateX = useTransform(mouseY, [-0.5, 0.5], ["6deg", "-6deg"]);
    const rotateY = useTransform(mouseX, [-0.5, 0.5], ["-6deg", "6deg"]);

    const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
        if (!canHover || !ref.current) return;

        const rect = ref.current.getBoundingClientRect();
        const width = rect.width;
        const height = rect.height;

        if (enableTilt) {
            x.set((e.clientX - rect.left - width / 2) / width);
            y.set((e.clientY - rect.top - height / 2) / height);
        }

        mouseXPos.set(e.clientX - rect.left);
        mouseYPos.set(e.clientY - rect.top);
    };

    const handleMouseLeave = () => {
        x.set(0);
        y.set(0);
    };

    const spotlightBg = useMotionTemplate`radial-gradient(380px circle at ${mouseXPos}px ${mouseYPos}px, rgba(139, 92, 246, 0.14), transparent 80%)`;
    const activeTilt = canHover && enableTilt;

    return (
        <motion.div
            ref={ref}
            style={
                activeTilt
                    ? {
                          rotateX,
                          rotateY,
                          transformStyle: "preserve-3d",
                      }
                    : undefined
            }
            onMouseMove={canHover ? handleMouseMove : undefined}
            onMouseLeave={canHover ? handleMouseLeave : undefined}
            className={cn(
                "p-5 sm:p-6 rounded-2xl transition-all duration-300 relative overflow-hidden group backdrop-blur-md md:backdrop-blur-xl",
                "bg-white/80 dark:bg-slate-900/65",
                "border border-slate-200/70 dark:border-white/10",
                "hover:border-primary-start/40 dark:hover:border-accent/40",
                "shadow-[0_8px_24px_rgb(0,0,0,0.04)] dark:shadow-[0_10px_28px_rgba(0,0,0,0.4)]",
                "md:hover:shadow-[0_20px_40px_rgba(59,130,246,0.12)] md:dark:hover:shadow-[0_20px_40px_rgba(139,92,246,0.2)]",
                "active:scale-[0.995] md:active:scale-100",
                className
            )}
        >
            {canHover && (
                <motion.div
                    className="pointer-events-none absolute -inset-px rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                    style={{ background: spotlightBg }}
                />
            )}

            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary-start/40 dark:via-accent/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none" />

            <div style={activeTilt ? { transform: "translateZ(12px)" } : undefined} className="relative z-10 h-full flex flex-col">
                {children}
            </div>
        </motion.div>
    );
};
