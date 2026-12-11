"use client";

import { Float, MeshDistortMaterial, Sphere } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useEffect, useState } from "react";

const Blob = ({
    position,
    color,
    speed = 1,
}: {
    position: [number, number, number];
    color: string;
    speed?: number;
}) => {
    return (
        <Float speed={speed} rotationIntensity={0.8} floatIntensity={1.5}>
            <Sphere args={[1, 48, 48]} position={position} scale={1.2}>
                <MeshDistortMaterial
                    color={color}
                    attach="material"
                    distort={0.3}
                    speed={1.2}
                    roughness={0.8}
                    metalness={0.1}
                    transparent
                    opacity={0.25}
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
                <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-indigo-500/20 blur-3xl animate-float-slow" />
                <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-pink-500/15 blur-3xl animate-float-slow-reverse" />
            </div>
        );
    }

    return (
        <div className="absolute inset-0 z-0 opacity-30 dark:opacity-40 pointer-events-none">
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 5] }}>
                <ambientLight intensity={0.9} />
                <directionalLight position={[10, 10, 5]} intensity={1.2} />
                <Suspense fallback={null}>
                    <Blob position={[3.5, 0.8, -1]} color="#6366F1" speed={1.5} />
                    <Blob position={[-3.5, -1.2, -1]} color="#EC4899" speed={1.2} />
                    <Blob position={[0, 2.8, -2]} color="#3B82F6" speed={1} />
                </Suspense>
            </Canvas>
        </div>
    );
};
