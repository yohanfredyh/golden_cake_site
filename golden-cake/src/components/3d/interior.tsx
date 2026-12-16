"use client";

import { RoundedBox, Sparkles, Text } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { BUILDING } from "@/features/shop-3d/zones";
import { Cake, Topper } from "./cake";
import { Chandelier, Cloche, FlowerBed, Topiary } from "./decor";
import { useFloorWalk } from "./exterior";
import { FONT_DISPLAY, FONT_DISPLAY_ITALIC, FONT_SANS, GLYPHS } from "./fonts";
import { useMaterials } from "./materials";
import { archFrameShape, archShape } from "./shapes";

const W = BUILDING.halfWidth - 0.15; // face intérieure des murs latéraux
const BACK = -BUILDING.depth + 0.15; // face intérieure du mur du fond

/** Panneau chocolat à lettres dorées, lisible des deux côtés si `twoSided`. */
function HangingSign({
  text,
  position,
  rotationY,
  width = 2.8,
}: {
  text: string;
  position: [number, number, number];
  rotationY: number;
  width?: number;
}) {
  const mats = useMaterials();
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      {[-0.9, 0.9].map((x) => (
        <mesh key={x} material={mats.metal} position={[x * (width / 2.8), 0.55, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.9, 6]} />
        </mesh>
      ))}
      <RoundedBox args={[width, 0.56, 0.07]} radius={0.03} smoothness={3} material={mats.signage} />
      {[1, -1].map((face) => (
        <Text
          key={face}
          font={FONT_DISPLAY}
          characters={GLYPHS}
          fontSize={0.2}
          letterSpacing={0.12}
          anchorX="center"
          anchorY="middle"
          position={[0, 0, face * 0.04]}
          rotation={[0, face === 1 ? 0 : Math.PI, 0]}
        >
          {text}
          <primitive object={mats.display} attach="material" />
        </Text>
      ))}
    </group>
  );
}

/** Texte en frise sur un mur (couleur enseigne). */
function WallFrieze({ text, position, rotationY }: { text: string; position: [number, number, number]; rotationY: number }) {
  return (
    <Text
      font={FONT_SANS}
      characters={GLYPHS}
      fontSize={0.13}
      letterSpacing={0.35}
      anchorX="center"
      anchorY="middle"
      position={position}
      rotation={[0, rotationY, 0]}
      color="#49332F"
    >
      {text}
    </Text>
  );
}

/** Arche séparant deux espaces (piliers ivoire, arc doré). */
function ZoneArch({ x }: { x: number }) {
  const mats = useMaterials();
  const radius = 1.7;
  const zCenter = -6;
  return (
    <group position={[x, 0, zCenter]}>
      {[-radius, radius].map((dz) => (
        <group key={dz} position={[0, 0, dz]}>
          <mesh material={mats.counter} position={[0, 1.5, 0]}>
            <cylinderGeometry args={[0.13, 0.15, 3, 20]} />
          </mesh>
          <mesh material={mats.metal} position={[0, 3.02, 0]}>
            <cylinderGeometry args={[0.18, 0.15, 0.08, 20]} />
          </mesh>
          <mesh material={mats.metal} position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.2, 0.22, 0.1, 20]} />
          </mesh>
        </group>
      ))}
      <mesh material={mats.metal} position={[0, 3.05, 0]} rotation={[0, Math.PI / 2, 0]}>
        <torusGeometry args={[radius, 0.06, 10, 48, Math.PI]} />
      </mesh>
    </group>
  );
}

function Reception() {
  const mats = useMaterials();
  const z = -9.7;
  return (
    <group>
      {/* Comptoir */}
      <RoundedBox args={[4.4, 1.05, 0.9]} radius={0.05} smoothness={3} material={mats.counter} position={[0, 0.525, z]} />
      <mesh material={mats.decoration} position={[0, 0.5, z + 0.455]}>
        <boxGeometry args={[4.0, 0.72, 0.02]} />
      </mesh>
      {[-1.6, -0.55, 0.55, 1.6].map((x) => (
        <mesh key={x} material={mats.metal} position={[x, 0.5, z + 0.47]}>
          <boxGeometry args={[0.03, 0.72, 0.01]} />
        </mesh>
      ))}
      <mesh material={mats.metal} position={[0, 1.065, z]}>
        <boxGeometry args={[4.5, 0.04, 1.0]} />
      </mesh>

      {/* Gâteaux sous cloche */}
      {[-1.45, 1.45].map((x, i) => (
        <Cloche key={x} position={[x, 1.085, z]}>
          <Cake
            pearls={false}
            plate={false}
            tiers={[
              { radius: 0.2, height: 0.14, frosting: i ? "frostingRose" : "frostingIvory" },
              { radius: 0.14, height: 0.11, frosting: i ? "frostingIvory" : "frostingPink" },
            ]}
          />
        </Cloche>
      ))}
      {/* Bouquet central */}
      <group position={[0, 1.085, z]}>
        <mesh material={mats.ivoryMatte} position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.09, 0.12, 0.34, 20]} />
        </mesh>
        <FlowerBed position={[0, 0.4, 0]} width={0.36} depth={0.3} count={14} seed={21} />
      </group>

      {/* Enseigne murale */}
      <group position={[0, 3.25, BACK + 0.06]}>
        <RoundedBox args={[5.8, 1.75, 0.08]} radius={0.04} smoothness={3} material={mats.signage} />
        <mesh material={mats.metal} position={[0, 0, -0.02]}>
          <boxGeometry args={[5.96, 1.91, 0.04]} />
        </mesh>
        <Text font={FONT_DISPLAY} characters={GLYPHS} fontSize={0.56} letterSpacing={0.14} anchorX="center" anchorY="middle" position={[0, 0.22, 0.05]}>
          GOLDEN CAKE
          <primitive object={mats.display} attach="material" />
        </Text>
        <Text font={FONT_DISPLAY_ITALIC} characters={GLYPHS} fontSize={0.2} anchorX="center" anchorY="middle" position={[0, -0.38, 0.05]} color="#FFFEFA">
          L’art de sublimer vos gâteaux
        </Text>
      </group>

      {/* Étagères décoratives */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 4.6, 0, BACK + 0.25]}>
          {[1.5, 2.4].map((y) => (
            <mesh key={y} material={mats.counter} position={[0, y, 0]}>
              <boxGeometry args={[1.6, 0.05, 0.4]} />
            </mesh>
          ))}
          <group position={[-0.4, 1.525, 0]} scale={0.6}>
            <Cake tiers={[{ radius: 0.3, height: 0.25, frosting: "frostingPink" }]} />
          </group>
          <group position={[0.4, 1.525, 0]} scale={0.55}>
            <Cake tiers={[{ radius: 0.3, height: 0.22, frosting: "frostingCream" }, { radius: 0.2, height: 0.2, frosting: "frostingRose" }]} />
          </group>
          <group position={[0, 2.425, 0]} scale={0.6}>
            <Cake tiers={[{ radius: 0.32, height: 0.24, frosting: "frostingChocolate" }]} />
          </group>
        </group>
      ))}

      {/* Pièce maîtresse au centre du tapis */}
      <group position={[0, 0, -5.4]}>
        <mesh material={mats.counter} position={[0, 0.38, 0]}>
          <cylinderGeometry args={[0.55, 0.45, 0.76, 32]} />
        </mesh>
        <mesh material={mats.metal} position={[0, 0.77, 0]}>
          <cylinderGeometry args={[0.6, 0.6, 0.03, 32]} />
        </mesh>
        <group position={[0, 0.785, 0]}>
          <Cake
            tiers={[
              { radius: 0.42, height: 0.28, frosting: "frostingIvory" },
              { radius: 0.32, height: 0.25, frosting: "frostingPink" },
              { radius: 0.22, height: 0.22, frosting: "frostingRose" },
            ]}
            topper={<Topper text="Golden" size={0.15} />}
          />
        </group>
      </group>
    </group>
  );
}

function WelcomeEasel() {
  const mats = useMaterials();
  return (
    <group position={[2.1, 0, -2.3]} rotation={[0, -0.55, 0]}>
      {[-0.35, 0.35].map((x) => (
        <mesh key={x} material={mats.metal} position={[x, 0.75, -0.05]} rotation={[0.08, 0, 0]}>
          <cylinderGeometry args={[0.015, 0.015, 1.5, 6]} />
        </mesh>
      ))}
      <group position={[0, 1.25, 0]} rotation={[-0.08, 0, 0]}>
        <RoundedBox args={[0.95, 0.75, 0.03]} radius={0.02} smoothness={3} material={mats.counter} />
        <mesh material={mats.metal} position={[0, 0, -0.005]}>
          <boxGeometry args={[1.01, 0.81, 0.02]} />
        </mesh>
        <Text font={FONT_DISPLAY_ITALIC} characters={GLYPHS} fontSize={0.12} anchorX="center" position={[0, 0.18, 0.02]} color="#49332F">
          Bienvenue
        </Text>
        <Text
          font={FONT_SANS}
          characters={GLYPHS}
          fontSize={0.045}
          maxWidth={0.8}
          lineHeight={1.4}
          textAlign="center"
          anchorX="center"
          position={[0, -0.05, 0.02]}
          color="#49332F"
        >
          {"Cliquez sur un présentoir\npour découvrir nos créations"}
        </Text>
      </group>
    </group>
  );
}

function PrintWorkshop() {
  const mats = useMaterials();
  return (
    <group position={[4.4, 0, -10.4]}>
      <mesh material={mats.counter} position={[0, 0.9, 0]}>
        <boxGeometry args={[2.3, 0.06, 0.95]} />
      </mesh>
      {[
        [-1.05, -0.4],
        [1.05, -0.4],
        [-1.05, 0.4],
        [1.05, 0.4],
      ].map(([x, z]) => (
        <mesh key={`${x}${z}`} material={mats.metal} position={[x, 0.45, z]}>
          <cylinderGeometry args={[0.025, 0.025, 0.9, 8]} />
        </mesh>
      ))}
      {/* Imprimante alimentaire */}
      <RoundedBox args={[0.75, 0.32, 0.5]} radius={0.04} smoothness={3} material={mats.ivoryMatte} position={[-0.4, 1.09, 0]} />
      <mesh material={mats.signage} position={[-0.4, 1.12, 0.252]}>
        <boxGeometry args={[0.5, 0.025, 0.01]} />
      </mesh>
      <mesh material={mats.counter} position={[-0.4, 1.0, 0.36]} rotation={[-0.25, 0, 0]}>
        <boxGeometry args={[0.42, 0.005, 0.28]} />
      </mesh>
      <mesh material={mats.decoration} position={[-0.12, 1.2, 0.252]}>
        <sphereGeometry args={[0.018, 10, 8]} />
      </mesh>
      {/* Pile de feuilles A4 */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} material={i % 2 ? mats.ivoryMatte : mats.counter} position={[0.55, 0.94 + i * 0.008, 0]} rotation={[0, 0.05 * i, 0]}>
          <boxGeometry args={[0.42, 0.006, 0.6]} />
        </mesh>
      ))}
    </group>
  );
}

export function Interior() {
  const mats = useMaterials();
  const onFloorClick = useFloorWalk();

  const arch = useMemo(() => {
    const extrude = (shape: THREE.Shape, depth: number) =>
      new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: false, curveSegments: 20 });
    return {
      frame: extrude(archFrameShape(1.4, 2.5, 0.06), 0.04),
      fill: new THREE.ShapeGeometry(archShape(1.4, 2.5), 20),
    };
  }, []);

  return (
    <group>
      {/* Sol + tapis */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, -BUILDING.depth / 2]} material={mats.floor} onClick={onFloorClick}>
        <planeGeometry args={[BUILDING.halfWidth * 2, BUILDING.depth]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.006, -5.4]} material={mats.decoration} onClick={onFloorClick}>
        <circleGeometry args={[2.1, 48]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.008, -5.4]} material={mats.metal}>
        <ringGeometry args={[1.95, 2.0, 64]} />
      </mesh>

      {/* Lambris + moulures */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <mesh material={mats.counter} position={[side * (W - 0.03), 0.55, -6]}>
            <boxGeometry args={[0.06, 1.1, BUILDING.depth - 0.4]} />
          </mesh>
          <mesh material={mats.metal} position={[side * (W - 0.05), 1.12, -6]}>
            <boxGeometry args={[0.08, 0.04, BUILDING.depth - 0.4]} />
          </mesh>
          <mesh material={mats.metal} position={[side * (W - 0.04), BUILDING.height - 0.12, -6]}>
            <boxGeometry args={[0.08, 0.08, BUILDING.depth - 0.3]} />
          </mesh>
        </group>
      ))}
      <mesh material={mats.counter} position={[0, 0.55, BACK + 0.03]}>
        <boxGeometry args={[BUILDING.halfWidth * 2 - 0.4, 1.1, 0.06]} />
      </mesh>
      <mesh material={mats.metal} position={[0, 1.12, BACK + 0.05]}>
        <boxGeometry args={[BUILDING.halfWidth * 2 - 0.4, 0.04, 0.08]} />
      </mesh>

      {/* Arches murales roses : une par paire de présentoirs Cake Toppers */}
      {[-3.4, -6.0, -8.6].map((z) => (
        <group key={z} position={[-W + 0.02, 1.15, z]} rotation={[0, Math.PI / 2, 0]}>
          <mesh geometry={arch.fill} material={mats.rose} />
          <mesh geometry={arch.frame} material={mats.metal} />
        </group>
      ))}

      <ZoneArch x={-3.05} />
      <ZoneArch x={3.05} />
      <HangingSign text="CAKE TOPPERS" position={[-3.05, 4.05, -6]} rotationY={Math.PI / 2} />
      <HangingSign text="IMPRESSION" position={[3.05, 4.05, -6]} rotationY={-Math.PI / 2} width={2.6} />

      <WallFrieze text="ANNIVERSAIRES · MARIAGES · BAPTÊMES · ÉVÉNEMENTS" position={[-W + 0.02, 4.3, -6]} rotationY={Math.PI / 2} />
      <WallFrieze text="PHOTOS · LOGOS · ILLUSTRATIONS · FORMAT A4" position={[W - 0.02, 4.3, -6]} rotationY={-Math.PI / 2} />

      <Reception />
      <WelcomeEasel />
      <PrintWorkshop />
      <Chandelier position={[0, 4.35, -5.6]} />
      <Topiary position={[-2.3, 0, -1.0]} scale={0.9} />
      <Topiary position={[2.4, 0, -10.2]} scale={0.9} />
      <Topiary position={[-2.4, 0, -10.2]} scale={0.9} />

      {/* Paillettes dorées flottant dans l'espace Cake Toppers */}
      <Sparkles position={[-5.6, 2.2, -6.5]} scale={[3, 2.2, 8]} count={45} size={2.2} speed={0.25} opacity={0.8} color="#D5B47A" />
    </group>
  );
}
