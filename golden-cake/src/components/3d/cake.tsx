"use client";

import { Instance, Instances, Text } from "@react-three/drei";
import { useMemo, type ReactNode } from "react";
import type * as THREE from "three";
import { FONT_DISPLAY, GLYPHS } from "./fonts";
import { useMaterials, type ShopMaterials } from "./materials";

export type Tier = { radius: number; height: number; frosting: keyof ShopMaterials };

type CakeProps = {
  tiers: Tier[];
  /** Image imprimée sur le dessus (impression comestible). */
  printedTop?: THREE.Texture;
  /** Élément posé au sommet (topper). Positionné automatiquement. */
  topper?: ReactNode;
  pearls?: boolean;
  plate?: boolean;
};

function PearlRing({ radius, y, count }: { radius: number; y: number; count: number }) {
  const mats = useMaterials();
  const positions = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return [Math.cos(a) * radius, y, Math.sin(a) * radius] as [number, number, number];
      }),
    [radius, y, count],
  );
  return (
    <Instances limit={count} material={mats.pearl}>
      <sphereGeometry args={[0.022, 8, 6]} />
      {positions.map((p, i) => (
        <Instance key={i} position={p} />
      ))}
    </Instances>
  );
}

/** Gâteau à étages (géométrie légère, optimisée mobile). */
export function Cake({ tiers, printedTop, topper, pearls = true, plate = true }: CakeProps) {
  const mats = useMaterials();
  // Empilement des étages : chaque étage commence au sommet du précédent.
  const { stacked, y } = useMemo(() => {
    const start = plate ? 0.03 : 0;
    const list = tiers.reduce<(Tier & { base: number })[]>((acc, tier) => {
      const prev = acc[acc.length - 1];
      acc.push({ ...tier, base: prev ? prev.base + prev.height : start });
      return acc;
    }, []);
    const last = list[list.length - 1];
    return { stacked: list, y: last ? last.base + last.height : start };
  }, [tiers, plate]);
  const top = stacked[stacked.length - 1];

  return (
    <group>
      {plate && (
        <mesh material={mats.metal} position={[0, 0.015, 0]}>
          <cylinderGeometry args={[(tiers[0]?.radius ?? 0.3) + 0.07, (tiers[0]?.radius ?? 0.3) + 0.05, 0.03, 40]} />
        </mesh>
      )}
      {stacked.map((tier, i) => (
        <group key={i}>
          <mesh material={mats[tier.frosting] as THREE.Material} position={[0, tier.base + tier.height / 2, 0]}>
            <cylinderGeometry args={[tier.radius, tier.radius, tier.height, 40]} />
          </mesh>
          {pearls && <PearlRing radius={tier.radius} y={tier.base + 0.02} count={Math.round(tier.radius * 70)} />}
        </group>
      ))}
      {printedTop && top && (
        <mesh position={[0, y + 0.002, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[top.radius * 0.92, 40]} />
          <meshStandardMaterial map={printedTop} roughness={0.6} />
        </mesh>
      )}
      {topper && <group position={[0, y, 0]}>{topper}</group>}
    </group>
  );
}

/** Topper en « carton pailleté » : texte découpé monté sur deux piques. */
export function Topper({
  text,
  finish = "gold",
  size = 0.13,
}: {
  text: string;
  finish?: "gold" | "silver" | "pink";
  size?: number;
}) {
  const mats = useMaterials();
  const material = finish === "silver" ? mats.glitterSilver : finish === "pink" ? mats.glitterPink : mats.glitterGold;
  const lines = text.split("\n").length;
  const stickHeight = 0.16;

  return (
    <group>
      {[-0.08, 0.08].map((x) => (
        <mesh key={x} material={mats.metal} position={[x, stickHeight / 2, 0]}>
          <cylinderGeometry args={[0.005, 0.005, stickHeight, 6]} />
        </mesh>
      ))}
      <Text
        font={FONT_DISPLAY}
        characters={GLYPHS}
        fontSize={size}
        lineHeight={1}
        maxWidth={0.9}
        textAlign="center"
        anchorX="center"
        anchorY="bottom"
        position={[0, stickHeight - 0.02, 0]}
        outlineWidth={0.004}
        outlineColor="#B58A4A"
        letterSpacing={lines > 1 ? 0 : 0.02}
      >
        {text}
        <primitive object={material} attach="material" />
      </Text>
    </group>
  );
}
