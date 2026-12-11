"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { PointMaterial, Points } from "@react-three/drei";
// @ts-expect-error maath dist bundle lacks type declarations
import * as random from "maath/random/dist/maath-random.esm";
import { Suspense, useEffect, useRef, useState } from "react";
import type { Points as ThreePoints } from "three";
import { useSettings } from "@/context/SettingsContext";

function Stars({ color }: { color: string }) {
    const ref = useRef<ThreePoints>(null);
    const [sphere] = useState(() => random.inSphere(new Float32Array(3000), { radius: 1.5 }));

    useFrame((_state, delta) => {
        if (ref.current) {
            ref.current.rotation.x -= delta / 12;
            ref.current.rotation.y -= delta / 18;
        }
    });

    return (
        <group rotation={[0, 0, Math.PI / 4]}>
            <Points ref={ref} positions={sphere} stride={3} frustumCulled={false}>
                <PointMaterial
                    transparent
                    color={color}
                    size={0.0022}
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

    if (!enableWebGL) {
        return null;
    }

    const isDark =
        theme === "dark" ||
        (theme === "system" &&
            typeof window !== "undefined" &&
            window.matchMedia("(prefers-color-scheme: dark)").matches);

    const starColor = isDark ? "#8B5CF6" : "#2563EB";

    return (
        <div className="fixed inset-0 z-[-1] pointer-events-none">
            <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 1] }}>
                <Suspense fallback={null}>
                    <Stars color={starColor} />
                </Suspense>
            </Canvas>
        </div>
    );
};
