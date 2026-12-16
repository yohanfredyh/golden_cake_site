"use client";

import { Instance, Instances } from "@react-three/drei";
import { useMemo } from "react";
import { useMaterials } from "./materials";
import { seededRandom } from "./shapes";

type V3 = [number, number, number];

/** Topiaire fleurie (boules roses en pot ivoire cerclé d'or). */
export function Topiary({ position, scale = 1 }: { position: V3; scale?: number }) {
  const mats = useMaterials();
  return (
    <group position={position} scale={scale}>
      <mesh material={mats.counter} position={[0, 0.27, 0]}>
        <cylinderGeometry args={[0.26, 0.2, 0.54, 24]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.26, 0.02, 8, 32]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 0.85, 0]}>
        <cylinderGeometry args={[0.025, 0.025, 0.65, 8]} />
      </mesh>
      <mesh material={mats.decoration} position={[0, 1.3, 0]}>
        <sphereGeometry args={[0.42, 24, 18]} />
      </mesh>
      <mesh material={mats.nude} position={[0, 1.85, 0]}>
        <sphereGeometry args={[0.22, 20, 14]} />
      </mesh>
    </group>
  );
}

/** Lanterne murale / sur pied, avec globe lumineux. */
export function Lantern({ position, pole = 0 }: { position: V3; pole?: number }) {
  const mats = useMaterials();
  return (
    <group position={position}>
      {pole > 0 && (
        <mesh material={mats.metal} position={[0, -pole / 2, 0]}>
          <cylinderGeometry args={[0.04, 0.06, pole, 10]} />
        </mesh>
      )}
      <mesh material={mats.metal} position={[0, 0.2, 0]}>
        <coneGeometry args={[0.16, 0.14, 16]} />
      </mesh>
      <mesh material={mats.warmLight}>
        <sphereGeometry args={[0.13, 20, 14]} />
      </mesh>
      <mesh material={mats.metal} position={[0, -0.15, 0]}>
        <cylinderGeometry args={[0.07, 0.05, 0.06, 12]} />
      </mesh>
    </group>
  );
}

/** Cloche de présentation en verre sur plateau doré. */
export function Cloche({ position, children }: { position: V3; children?: React.ReactNode }) {
  const mats = useMaterials();
  return (
    <group position={position}>
      <mesh material={mats.metal} position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.3, 0.32, 0.04, 32]} />
      </mesh>
      <group position={[0, 0.04, 0]}>{children}</group>
      {/* Paroi (0.04 → 0.30) puis dôme (0.30 → 0.58) */}
      <mesh material={mats.glass} position={[0, 0.17, 0]}>
        <cylinderGeometry args={[0.28, 0.28, 0.26, 32, 1, true]} />
      </mesh>
      <mesh material={mats.glass} position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.28, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 0.6, 0]}>
        <sphereGeometry args={[0.035, 12, 8]} />
      </mesh>
    </group>
  );
}

/** Lustre : couronne dorée et bougies lumineuses. */
export function Chandelier({ position }: { position: V3 }) {
  const mats = useMaterials();
  const candles = 10;
  return (
    <group position={position}>
      <mesh material={mats.metal} position={[0, 0.45, 0]}>
        <cylinderGeometry args={[0.012, 0.012, 0.9, 6]} />
      </mesh>
      <mesh material={mats.metal} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.75, 0.03, 10, 48]} />
      </mesh>
      <mesh material={mats.metal} rotation={[Math.PI / 2, 0, 0]} position={[0, -0.25, 0]}>
        <torusGeometry args={[0.45, 0.025, 10, 40]} />
      </mesh>
      {Array.from({ length: candles }, (_, i) => {
        const a = (i / candles) * Math.PI * 2;
        return (
          <mesh key={i} material={mats.warmLight} position={[Math.cos(a) * 0.75, 0.09, Math.sin(a) * 0.75]}>
            <sphereGeometry args={[0.055, 12, 8]} />
          </mesh>
        );
      })}
      <mesh material={mats.warmLight} position={[0, -0.32, 0]}>
        <sphereGeometry args={[0.12, 16, 12]} />
      </mesh>
    </group>
  );
}

/** Arche de ballons (rose, ivoire, or) encadrant l'entrée. */
export function BalloonArch({ position, radius = 1.75, legHeight = 1.6 }: { position: V3; radius?: number; legHeight?: number }) {
  const mats = useMaterials();
  const groups = useMemo(() => {
    const rand = seededRandom(42);
    const pts: { p: V3; s: number }[] = [];
    // Jambes verticales
    for (const side of [-1, 1]) {
      for (let y = 0.25; y < legHeight; y += 0.24) {
        pts.push({ p: [side * radius + (rand() - 0.5) * 0.12, y, (rand() - 0.5) * 0.2], s: 0.15 + rand() * 0.08 });
      }
    }
    // Arc supérieur
    const n = 26;
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI;
      pts.push({
        p: [Math.cos(a) * radius + (rand() - 0.5) * 0.1, legHeight + Math.sin(a) * radius, (rand() - 0.5) * 0.22],
        s: 0.15 + rand() * 0.09,
      });
    }
    const buckets: { p: V3; s: number }[][] = [[], [], []];
    pts.forEach((pt, i) => buckets[i % 3].push(pt));
    return buckets;
  }, [radius, legHeight]);

  const materials = [mats.frostingPink, mats.pearl, mats.glitterGold];
  return (
    <group position={position}>
      {groups.map((bucket, gi) => (
        <Instances key={gi} limit={bucket.length} material={materials[gi]}>
          <sphereGeometry args={[1, 16, 12]} />
          {bucket.map((b, i) => (
            <Instance key={i} position={b.p} scale={b.s} />
          ))}
        </Instances>
      ))}
    </group>
  );
}

/** Massif de fleurs (boules pastel) posé dans une jardinière. */
export function FlowerBed({ position, width, depth = 0.4, count = 22, seed = 7 }: { position: V3; width: number; depth?: number; count?: number; seed?: number }) {
  const mats = useMaterials();
  const flowers = useMemo(() => {
    const rand = seededRandom(seed);
    return Array.from({ length: count }, () => ({
      p: [(rand() - 0.5) * width, 0.05 + rand() * 0.12, (rand() - 0.5) * depth] as V3,
      s: 0.08 + rand() * 0.07,
      k: Math.floor(rand() * 3),
    }));
  }, [width, depth, count, seed]);
  const materials = [mats.decoration, mats.rose, mats.nude];

  return (
    <group position={position}>
      {materials.map((m, k) => (
        <Instances key={k} limit={count} material={m}>
          <sphereGeometry args={[1, 12, 10]} />
          {flowers
            .filter((f) => f.k === k)
            .map((f, i) => (
              <Instance key={i} position={f.p} scale={f.s} />
            ))}
        </Instances>
      ))}
    </group>
  );
}

/** Jardin pastel lointain (boules végétales roses), une seule passe de rendu par teinte. */
export function PastelGarden({ count = 36, seed = 11 }: { count?: number; seed?: number }) {
  const mats = useMaterials();
  const items = useMemo(() => {
    const rand = seededRandom(seed);
    const list: { p: V3; s: number; k: number }[] = [];
    for (let i = 0; i < count; i++) {
      const a = Math.PI * (0.05 + rand() * 0.9) * (rand() > 0.5 ? 1 : -1) + Math.PI / 2;
      const r = 14 + rand() * 10;
      const s = 0.8 + rand() * 1.6;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r - 4;
      if (z < 2 && Math.abs(x) < 10) continue; // pas derrière ni dans la boutique
      list.push({ p: [x, s * 0.7, z], s, k: Math.floor(rand() * 3) });
    }
    return list;
  }, [count, seed]);
  const materials = [mats.decoration, mats.rose, mats.nude];

  return (
    <>
      {materials.map((m, k) => (
        <Instances key={k} limit={count} material={m}>
          <sphereGeometry args={[1, 16, 12]} />
          {items
            .filter((it) => it.k === k)
            .map((it, i) => (
              <Instance key={i} position={it.p} scale={it.s} />
            ))}
        </Instances>
      ))}
    </>
  );
}
