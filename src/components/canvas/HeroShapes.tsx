"use client";

import { Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";

const Blob = ({
    position,
    color,
    speed = 1,
    scale = 1.2,
}: {
    position: [number, number, number];
    color: string;
    speed?: number;
    scale?: number;
}) => {
    return (
        <Float speed={speed} rotationIntensity={0.9} floatIntensity={1.6}>
            <Sphere args={[1, 48, 48]} position={position} scale={scale}>
                <MeshDistortMaterial
                    color={color}
                    attach="material"
                    distort={0.34}
                    speed={1.35}
                    roughness={0.65}
                    metalness={0.15}
                    transparent
                    opacity={0.3}
                />
            </Sphere>
        </Float>
    );
};

export const HeroShapes = () => {
    const [enableWebGL, setEnableWebGL] = useState(false);

    useEffect(() => {
        const mqDesktop = window.matchMedia("(min-width: 768px)");
        const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
        const update = () => setEnableWebGL(mqDesktop.matches && !mqReduced.matches);
        update();
        mqDesktop.addEventListener("change", update);
        mqReduced.addEventListener("change", update);
        return () => {
            mqDesktop.removeEventListener("change", update);
            mqReduced.removeEventListener("change", update);
        };
    }, []);

    if (!enableWebGL) {
        return (
            <div aria-hidden="true" className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/25 blur-3xl animate-float-slow" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl animate-float-slow-reverse" />
            </div>
        );
    }

    return (
        <div className="absolute inset-0 z-0 opacity-35 dark:opacity-45 pointer-events-none">
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={1} />
                <directionalLight position={[10, 10, 5]} intensity={1.35} />
                <Suspense fallback={null}>
                    <Blob position={[3.6, 0.9, -1]} color="#6366F1" speed={1.5} scale={1.25} />
                    <Blob position={[-3.6, -1.1, -1]} color="#EC4899" speed={1.25} scale={1.15} />
                    <Blob position={[0.2, 2.7, -2]} color="#3B82F6" speed={1.1} scale={1.1} />
                    <Blob position={[1.4, -2.5, -1.8]} color="#06B6D4" speed={1.3} scale={0.95} />
                </Suspense>
            </Canvas>
        </div>
    );
};
