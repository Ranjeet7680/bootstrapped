"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { PointMaterial, Points } from "@react-three/drei";
// @ts-expect-error maath dist bundle lacks type declarations
import * as random from "maath/random/dist/maath-random.esm";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Group, Points as ThreePoints } from "three";
import { useSettings } from "@/context/SettingsContext";

function StarLayer({
    primaryColor,
    accentColor,
}: {
    primaryColor: string;
    accentColor: string;
}) {
    const groupRef = useRef<Group>(null);
    const primaryRef = useRef<ThreePoints>(null);
    const accentRef = useRef<ThreePoints>(null);
    const [sphereA] = useState(() => random.inSphere(new Float32Array(3000), { radius: 1.5 }));
    const [sphereB] = useState(() => random.inSphere(new Float32Array(1200), { radius: 1.25 }));

    useFrame((state, delta) => {
        if (primaryRef.current) {
            primaryRef.current.rotation.x -= delta / 14;
            primaryRef.current.rotation.y -= delta / 20;
        }
        if (accentRef.current) {
            accentRef.current.rotation.x += delta / 22;
            accentRef.current.rotation.y -= delta / 16;
        }
        if (groupRef.current) {
            const targetX = state.pointer.y * 0.08;
            const targetY = state.pointer.x * 0.08;
            groupRef.current.rotation.x += (targetX - groupRef.current.rotation.x) * 0.04;
            groupRef.current.rotation.y += (targetY - groupRef.current.rotation.y) * 0.04;
        }
    });

    return (
        <group ref={groupRef} rotation={[0, 0, Math.PI / 4]}>
            <Points ref={primaryRef} positions={sphereA} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color={primaryColor}
                    size={0.0024}
                    sizeAttenuation
                    depthWrite={false}
                />
            </Points>
            <Points ref={accentRef} positions={sphereB} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color={accentColor}
                    size={0.0028}
                    sizeAttenuation
                    depthWrite={false}
                />
            </Points>
        </group>
    );
}

export const Background3D = () => {
    const { theme } = useSettings();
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

    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

    const primaryColor = isDark ? "#A78BFA" : "#3B82F6";
    const accentColor = isDark ? "#22D3EE" : "#EC4899";

    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none overflow-hidden">
            {/* Ambient animated aurora backdrop */}
            <div
                aria-hidden="true"
                className="absolute -inset-[20%] opacity-55 dark:opacity-45 animate-aurora"
                style={{
                    background:
                        "radial-gradient(circle at 20% 25%, rgba(59,130,246,0.16), transparent 45%), radial-gradient(circle at 80% 20%, rgba(168,85,247,0.18), transparent 45%), radial-gradient(circle at 60% 80%, rgba(6,182,212,0.15), transparent 45%)",
                }}
            />

            {enableWebGL && (
                <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 1] }}>
                    <Suspense fallback={null}>
                        <StarLayer primaryColor={primaryColor} accentColor={accentColor} />
                    </Suspense>
                </Canvas>
            )}
        </div>
    );
};
