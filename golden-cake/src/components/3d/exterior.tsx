"use client";

import { Instance, Instances, RoundedBox, Text } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";
import { useShopStore } from "@/features/shop-3d/store";
import { BUILDING } from "@/features/shop-3d/zones";
import { BalloonArch, FlowerBed, Lantern, PastelGarden, Topiary } from "./decor";
import { FONT_DISPLAY, FONT_SANS, GLYPHS } from "./fonts";
import { useMaterials } from "./materials";
import { archFrameShape, archShape, facadeShape } from "./shapes";

const WINDOW = { width: 2.4, height: 2.6, y0: 0.9, offsetX: 4.7 };
const WALL_THICKNESS = 0.3;

/** Clic (et non glisser) au sol : déplacement vers ce point. */
export function useFloorWalk() {
  const walkTo = useShopStore((s) => s.walkTo);
  return (e: ThreeEvent<MouseEvent>) => {
    if (e.delta > 6) return; // c'était un glisser (rotation caméra)
    e.stopPropagation();
    walkTo(e.point.x, e.point.z);
  };
}

/** Auvent festonné rayé rose / ivoire au-dessus d'une vitrine. */
function Awning({ x }: { x: number }) {
  const mats = useMaterials();
  const stripes = 8;
  const width = WINDOW.width + 0.5;
  const w = width / stripes;
  return (
    <group position={[x, WINDOW.y0 + WINDOW.height + 0.35, 0.18]} rotation={[0.42, 0, 0]}>
      {[mats.decoration, mats.ivoryMatte].map((m, k) => (
        <Instances key={k} limit={stripes} material={m}>
          <boxGeometry args={[w, 0.035, 0.85]} />
          {Array.from({ length: stripes / 2 }, (_, i) => (
            <Instance key={i} position={[-width / 2 + w / 2 + (i * 2 + k) * w, 0, 0.42]} />
          ))}
        </Instances>
      ))}
      {/* Festons */}
      {[mats.decoration, mats.ivoryMatte].map((m, k) => (
        <Instances key={`f${k}`} limit={stripes} material={m}>
          <cylinderGeometry args={[w / 2, w / 2, 0.03, 16, 1, false, 0, Math.PI]} />
          {Array.from({ length: stripes / 2 }, (_, i) => (
            <Instance
              key={i}
              position={[-width / 2 + w / 2 + (i * 2 + k) * w, 0, 0.85]}
              rotation={[0, Math.PI / 2, 0]}
            />
          ))}
        </Instances>
      ))}
      <mesh material={mats.metal} position={[0, 0.02, 0.86]}>
        <boxGeometry args={[width, 0.03, 0.03]} />
      </mesh>
    </group>
  );
}

export function Exterior() {
  const mats = useMaterials();
  const onFloorClick = useFloorWalk();
  const width = BUILDING.halfWidth * 2 + WALL_THICKNESS;

  const geometries = useMemo(() => {
    const extrude = (shape: THREE.Shape, depth: number) =>
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 24 });
    return {
      facade: extrude(
        facadeShape(width, BUILDING.height, [
          { cx: 0, y0: 0, width: BUILDING.doorWidth, height: BUILDING.doorHeight },
          { cx: -WINDOW.offsetX, y0: WINDOW.y0, width: WINDOW.width, height: WINDOW.height },
          { cx: WINDOW.offsetX, y0: WINDOW.y0, width: WINDOW.width, height: WINDOW.height },
        ]),
        WALL_THICKNESS,
      ),
      doorFrame: extrude(archFrameShape(BUILDING.doorWidth, BUILDING.doorHeight, 0.12), 0.1),
      windowFrame: extrude(archFrameShape(WINDOW.width, WINDOW.height, 0.1), 0.08),
      windowGlass: new THREE.ShapeGeometry(archShape(WINDOW.width, WINDOW.height), 24),
    };
  }, [width]);

  return (
    <group>
      {/* Sol extérieur + allée */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.002, 8]} material={mats.floor} onClick={onFloorClick}>
        <circleGeometry args={[46, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.003, 5.2]} material={mats.counter}>
        <planeGeometry args={[3.4, 9.6]} />
      </mesh>
      {[-1.75, 1.75].map((x) => (
        <mesh key={x} position={[x, 0.004, 5.2]} rotation={[-Math.PI / 2, 0, 0]} material={mats.metal}>
          <planeGeometry args={[0.06, 9.6]} />
        </mesh>
      ))}

      {/* Façade percée (porte + 2 vitrines) */}
      <mesh geometry={geometries.facade} material={mats.wall} position={[0, 0, -WALL_THICKNESS / 2]} />
      <mesh geometry={geometries.doorFrame} material={mats.metal} position={[0, 0, 0.16]} />
      {[-WINDOW.offsetX, WINDOW.offsetX].map((x) => (
        <group key={x}>
          <mesh geometry={geometries.windowFrame} material={mats.metal} position={[x, WINDOW.y0, 0.16]} />
          <mesh geometry={geometries.windowGlass} material={mats.windowGlass} position={[x, WINDOW.y0, 0]} />
          <Awning x={x} />
          <mesh material={mats.counter} position={[x, 0.24, 0.42]}>
            <boxGeometry args={[2.7, 0.48, 0.5]} />
          </mesh>
          <mesh material={mats.metal} position={[x, 0.485, 0.42]}>
            <boxGeometry args={[2.74, 0.03, 0.54]} />
          </mesh>
          <FlowerBed position={[x, 0.48, 0.42]} width={2.5} seed={x > 0 ? 3 : 9} />
        </group>
      ))}

      {/* Murs latéraux, mur du fond, toiture */}
      {[-1, 1].map((side) => (
        <mesh key={side} material={mats.wall} position={[side * BUILDING.halfWidth, BUILDING.height / 2, -BUILDING.depth / 2]}>
          <boxGeometry args={[WALL_THICKNESS, BUILDING.height, BUILDING.depth]} />
        </mesh>
      ))}
      <mesh material={mats.wall} position={[0, BUILDING.height / 2, -BUILDING.depth]}>
        <boxGeometry args={[width, BUILDING.height, WALL_THICKNESS]} />
      </mesh>
      <mesh material={mats.counter} position={[0, BUILDING.height + 0.12, -BUILDING.depth / 2]}>
        <boxGeometry args={[width + 0.3, 0.24, BUILDING.depth + 0.6]} />
      </mesh>

      {/* Corniche dorée et soubassement */}
      <mesh material={mats.display} position={[0, BUILDING.height + 0.2, 0.12]}>
        <boxGeometry args={[width + 0.5, 0.36, 0.5]} />
      </mesh>
      <mesh material={mats.metal} position={[0, BUILDING.height - 0.05, 0.17]}>
        <boxGeometry args={[width + 0.1, 0.05, 0.06]} />
      </mesh>
      <mesh material={mats.floor} position={[0, 0.16, 0.18]}>
        <boxGeometry args={[width + 0.2, 0.32, 0.12]} />
      </mesh>

      {/* Enseigne GOLDEN CAKE */}
      <group position={[0, BUILDING.doorHeight + 0.92, 0.3]}>
        <RoundedBox args={[6.6, 1.1, 0.18]} radius={0.07} smoothness={4} material={mats.signage} />
        <mesh material={mats.metal} position={[0, 0, -0.01]}>
          <boxGeometry args={[6.78, 1.28, 0.12]} />
        </mesh>
        <Text
          font={FONT_DISPLAY}
          characters={GLYPHS}
          fontSize={0.52}
          letterSpacing={0.14}
          anchorX="center"
          anchorY="middle"
          position={[0, 0.12, 0.1]}
        >
          GOLDEN CAKE
          <primitive object={mats.display} attach="material" />
        </Text>
        <Text
          font={FONT_SANS}
          characters={GLYPHS}
          fontSize={0.1}
          letterSpacing={0.32}
          anchorX="center"
          anchorY="middle"
          position={[0, -0.33, 0.1]}
          color="#FFFEFA"
        >
          CAKE TOPPERS · IMPRESSION COMESTIBLE
        </Text>
      </group>

      {/* Marches, lanternes, topiaires, arche de ballons */}
      <mesh material={mats.counter} position={[0, 0.06, 0.8]}>
        <boxGeometry args={[3.8, 0.12, 1.2]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 0.121, 1.38]}>
        <boxGeometry args={[3.8, 0.01, 0.05]} />
      </mesh>
      {[-1, 1].map((side) => (
        <group key={side}>
          <Lantern position={[side * 1.95, 2.55, 0.35]} />
          <mesh material={mats.metal} position={[side * 1.95, 2.55, 0.22]}>
            <boxGeometry args={[0.05, 0.05, 0.28]} />
          </mesh>
          <Topiary position={[side * 2.35, 0, 1.1]} />
          <Lantern position={[side * 2.4, 2.9, 7.2]} pole={2.9} />
          <Topiary position={[side * 7.3, 0, 1.0]} scale={1.15} />
        </group>
      ))}
      <BalloonArch position={[0, 0, 0.55]} radius={1.6} legHeight={1.85} />

      <PastelGarden />
    </group>
  );
}
