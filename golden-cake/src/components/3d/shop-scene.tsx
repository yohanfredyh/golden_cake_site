"use client";

import { PerformanceMonitor } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import { Suspense, useState } from "react";
import * as THREE from "three";
import type { Placement } from "@/features/shop-3d/layout";
import { useShopStore } from "@/features/shop-3d/store";
import { brandColors } from "@/styles/tokens";
import { CameraRig } from "./camera-rig";
import { Lighting } from "./lighting";
import { MaterialsProvider } from "./materials";
import { ShopWorld } from "./shop-world";

export type ShopSceneProps = {
  placements: Placement[];
  textureUrls: Record<string, string>;
  lowPower: boolean;
};

/**
 * Canvas WebGL de la boutique. Chargé dynamiquement (sans SSR) : le code 3D
 * n'est téléchargé que sur cette page, après l'affichage de l'interface.
 */
export default function ShopScene({ placements, textureUrls, lowPower }: ShopSceneProps) {
  const maxDpr = lowPower ? 1.5 : 2;
  const [dpr, setDpr] = useState(Math.min(maxDpr, typeof window === "undefined" ? 1 : window.devicePixelRatio));
  const setMode = useShopStore((s) => s.setMode);
  const sky = brandColors.vanillaCream;

  return (
    <Canvas
      dpr={dpr}
      camera={{ fov: 55, near: 0.1, far: 90, position: [0, 4.2, 24] }}
      gl={{ antialias: !lowPower, powerPreference: "high-performance", alpha: false }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1.05;
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          setMode("2d", "La carte graphique a interrompu l'affichage 3D.");
        });
      }}
      onPointerMissed={() => useShopStore.getState().setHovered(null)}
      style={{ touchAction: "none" }}
    >
      <color attach="background" args={[sky]} />
      <fog attach="fog" args={[sky, 24, 60]} />
      <PerformanceMonitor
        onDecline={() => setDpr((d) => Math.max(1, d - 0.5))}
        onIncline={() => setDpr((d) => Math.min(maxDpr, d + 0.25))}
        flipflops={3}
        onFallback={() => setDpr(1)}
      >
        <MaterialsProvider>
          <Lighting lowPower={lowPower} />
          <Suspense fallback={null}>
            <ShopWorld placements={placements} textureUrls={textureUrls} lowPower={lowPower} />
          </Suspense>
          <CameraRig />
        </MaterialsProvider>
      </PerformanceMonitor>
    </Canvas>
  );
}
