"use client";

import { ContactShadows, useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Placement } from "@/features/shop-3d/layout";
import { useShopStore } from "@/features/shop-3d/store";
import { DisplaySlot, WallFrame } from "./display-slot";
import { Exterior } from "./exterior";
import { Interior } from "./interior";

type Props = {
  placements: Placement[];
  textureUrls: Record<string, string>;
  lowPower: boolean;
};

/** Signale que tout le contenu suspendu (polices, textures) est chargé. */
function ReadySignal() {
  const setSceneReady = useShopStore((s) => s.setSceneReady);
  useEffect(() => setSceneReady(), [setSceneReady]);
  return null;
}

export function ShopWorld({ placements, textureUrls, lowPower }: Props) {
  const gl = useMemo(() => ({ anisotropy: lowPower ? 2 : 8 }), [lowPower]);
  const textures = useTexture(textureUrls, (loaded) => {
    for (const t of Object.values(loaded as Record<string, THREE.Texture>)) {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = gl.anisotropy;
    }
  }) as Record<string, THREE.Texture>;

  return (
    <>
      <Exterior />
      <Interior />
      {placements.map((placement) => {
        const texture = textures[placement.product.slug];
        if (!texture) return null;
        return (
          <group key={placement.slot.id}>
            <DisplaySlot placement={placement} texture={texture} />
            {placement.slot.wallFrame && <WallFrame placement={placement} texture={texture} />}
          </group>
        );
      })}
      {/* Ombres de contact calculées une seule fois (scène statique) */}
      <ContactShadows
        frames={1}
        position={[0, 0.01, -6]}
        scale={[16, 12]}
        resolution={lowPower ? 256 : 512}
        blur={2.4}
        opacity={0.35}
        far={3}
        color="#49332F"
      />
      <ReadySignal />
    </>
  );
}
