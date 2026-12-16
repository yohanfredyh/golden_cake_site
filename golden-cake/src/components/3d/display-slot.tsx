"use client";

import { Html, RoundedBox, Text } from "@react-three/drei";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { focusPoseForSlot, topperLookFor, type Placement } from "@/features/shop-3d/layout";
import { useShopStore } from "@/features/shop-3d/store";
import { formatXOF } from "@/lib/format";
import { Cake, Topper, type Tier } from "./cake";
import { FONT_SANS, GLYPHS } from "./fonts";
import { useMaterials } from "./materials";

/** Recadre une texture façon « object-fit: cover » pour un support de ratio donné. */
function useCoverTexture(texture: THREE.Texture, aspect: number) {
  const tex = useMemo(() => {
    const t = texture.clone();
    const image = texture.image as { width?: number; height?: number } | undefined;
    const imageAspect = image?.width && image?.height ? image.width / image.height : aspect;
    if (imageAspect > aspect) {
      t.repeat.set(aspect / imageAspect, 1);
      t.offset.set((1 - aspect / imageAspect) / 2, 0);
    } else {
      t.repeat.set(1, imageAspect / aspect);
      t.offset.set(0, (1 - imageAspect / aspect) / 2);
    }
    t.needsUpdate = true;
    return t;
  }, [texture, aspect]);
  useEffect(() => () => tex.dispose(), [tex]);
  return tex;
}

/** Comportement interactif commun : survol, clic (≠ glisser), curseur. */
function useInteraction(placement: Placement) {
  const { product, slot } = placement;
  const hovered = useShopStore((s) => s.hoveredSlug === product.slug);
  const selected = useShopStore((s) => s.selectedSlug === product.slug);
  const setHovered = useShopStore((s) => s.setHovered);
  const focusOn = useShopStore((s) => s.focusOn);

  useEffect(() => {
    if (!hovered) return;
    document.body.style.cursor = "pointer";
    return () => {
      document.body.style.cursor = "";
    };
  }, [hovered]);

  const handlers = {
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      if (e.pointerType === "mouse") setHovered(product.slug);
    },
    onPointerOut: () => setHovered(null),
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (e.delta > 6) return; // glisser = rotation caméra, pas un clic
      const pose = focusPoseForSlot(slot);
      focusOn(product.slug, pose.camera, pose.target);
    },
  };

  return { hovered, active: hovered || selected, handlers };
}

/** Frosting déterministe par produit pour varier les gâteaux. */
function tiersFor(slug: string, printed: boolean): Tier[] {
  const palettes: [Tier["frosting"], Tier["frosting"]][] = [
    ["frostingIvory", "frostingPink"],
    ["frostingPink", "frostingIvory"],
    ["frostingCream", "frostingRose"],
    ["frostingRose", "frostingCream"],
    ["frostingChocolate", "frostingPink"],
  ];
  const hash = [...slug].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
  const [a, b] = palettes[hash % palettes.length];
  return printed
    ? [{ radius: 0.34, height: 0.26, frosting: a }]
    : [
        { radius: 0.3, height: 0.24, frosting: a },
        { radius: 0.21, height: 0.19, frosting: b },
      ];
}

function HoverLabel({ placement, y }: { placement: Placement; y: number }) {
  const { product } = placement;
  return (
    <Html position={[0, y, 0]} center distanceFactor={6} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
      <div className="w-max max-w-56 rounded-2xl border border-sand bg-ivory/95 px-4 py-2.5 text-center text-chocolate shadow-lift backdrop-blur">
        <p className="font-display text-base leading-tight">{product.name}</p>
        <p className="mt-0.5 text-xs">
          À partir de {formatXOF(product.basePrice)}
          {product.priceIsProvisional && <span className="italic"> · provisoire</span>}
        </p>
        <p className="mt-1 text-[0.65rem] tracking-wider uppercase opacity-80">Cliquer pour voir la fiche</p>
      </div>
    </Html>
  );
}

/** Présentoir doré + gâteau (topper ou impression) + carte photo du produit. */
export function DisplaySlot({ placement, texture }: { placement: Placement; texture: THREE.Texture }) {
  const mats = useMaterials();
  const { product, slot } = placement;
  const printed = product.category === "impression-comestible";
  const { hovered, active, handlers } = useInteraction(placement);
  const lift = useRef<THREE.Group>(null);
  const ring = useRef<THREE.Mesh>(null);
  const topper = useRef<THREE.Group>(null);
  const cardTexture = useCoverTexture(texture, 0.8);
  const topTexture = useCoverTexture(texture, 1);
  const look = topperLookFor(product);
  const tiers = useMemo(() => tiersFor(product.slug, printed), [product.slug, printed]);
  /** Hauteur du pied de la carte photo. */
  const cardY = printed ? 1.2 : 1.78;

  useFrame((state, delta) => {
    const k = 1 - Math.exp(-delta * 8);
    if (lift.current) {
      lift.current.position.y = THREE.MathUtils.lerp(lift.current.position.y, active ? 0.06 : 0, k);
    }
    if (ring.current) {
      const s = THREE.MathUtils.lerp(ring.current.scale.x, active ? 1 : 0.001, k);
      ring.current.scale.setScalar(s);
    }
    if (topper.current) {
      // Léger balancement du topper
      topper.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.8 + slot.position[2]) * 0.12;
    }
  });

  return (
    <group position={slot.position} rotation={[0, slot.rotationY, 0]} {...handlers}>
      <mesh ref={ring} material={mats.metal} position={[0, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={0.001}>
        <ringGeometry args={[0.62, 0.67, 48]} />
      </mesh>

      <group ref={lift}>
        {/* Colonne */}
        <mesh material={mats.metal} position={[0, 0.04, 0]}>
          <cylinderGeometry args={[0.48, 0.5, 0.08, 32]} />
        </mesh>
        <mesh material={mats.display} position={[0, 0.5, 0]}>
          <cylinderGeometry args={[0.36, 0.4, 0.84, 32]} />
        </mesh>
        <mesh material={mats.counter} position={[0, 0.95, 0]}>
          <cylinderGeometry args={[0.47, 0.44, 0.06, 32]} />
        </mesh>
        <Text
          font={FONT_SANS}
          characters={GLYPHS}
          fontSize={0.05}
          maxWidth={0.6}
          textAlign="center"
          anchorX="center"
          anchorY="middle"
          position={[0, 0.62, 0.395]}
          color="#49332F"
        >
          {product.name}
        </Text>

        {/* Gâteau */}
        <group position={[0, 0.98, 0]}>
          <Cake
            tiers={tiers}
            printedTop={printed ? topTexture : undefined}
            topper={
              printed ? undefined : (
                <group ref={topper}>
                  <Topper text={look.text} finish={look.finish} size={look.text.includes("\n") ? 0.085 : 0.12} />
                </group>
              )
            }
          />
        </group>

        {/* Carte photo sur pied : à côté (impression) ou derrière, en hauteur (toppers alignés) */}
        <group position={printed ? [0.7, 0, 0.12] : [0, 0, -0.4]} rotation={[0, printed ? -0.35 : 0, 0]}>
          <mesh material={mats.metal} position={[0, cardY / 2, -0.03]}>
            <cylinderGeometry args={[0.012, 0.018, cardY, 8]} />
          </mesh>
          <group position={[0, cardY + 0.22, 0]} rotation={[-0.06, 0, 0]} scale={printed ? 1 : 0.85}>
            <RoundedBox args={[0.42, 0.52, 0.02]} radius={0.01} smoothness={2} material={mats.metal} />
            <mesh position={[0, 0, 0.012]}>
              <planeGeometry args={[0.38, 0.475]} />
              <meshStandardMaterial map={cardTexture} roughness={0.55} />
            </mesh>
          </group>
        </group>
      </group>

      {hovered && <HoverLabel placement={placement} y={printed ? 2.05 : 2.55} />}
    </group>
  );
}

/** Cadre mural A4 (espace Impression) montrant le visuel du produit. */
export function WallFrame({ placement, texture }: { placement: Placement; texture: THREE.Texture }) {
  const mats = useMaterials();
  const frame = placement.slot.wallFrame;
  const { hovered, handlers } = useInteraction(placement);
  const a4 = 210 / 297;
  const tex = useCoverTexture(texture, a4);
  const group = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!group.current) return;
    const k = 1 - Math.exp(-delta * 8);
    group.current.scale.setScalar(THREE.MathUtils.lerp(group.current.scale.x, hovered ? 1.05 : 1, k));
  });

  if (!frame) return null;
  const h = 1.05;
  const w = h * a4;

  return (
    <group position={frame.position} rotation={[0, frame.rotationY, 0]} {...handlers}>
      <group ref={group}>
        <RoundedBox args={[w + 0.12, h + 0.12, 0.04]} radius={0.015} smoothness={2} material={mats.metal} />
        <mesh position={[0, 0, 0.022]} material={mats.ivoryMatte}>
          <planeGeometry args={[w + 0.06, h + 0.06]} />
        </mesh>
        <mesh position={[0, 0, 0.024]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial map={tex} roughness={0.5} />
        </mesh>
        <Text
          font={FONT_SANS}
          characters={GLYPHS}
          fontSize={0.045}
          letterSpacing={0.2}
          anchorX="center"
          anchorY="top"
          position={[0, -h / 2 - 0.1, 0.02]}
          color="#49332F"
        >
          FORMAT A4
        </Text>
      </group>
      {hovered && <HoverLabel placement={placement} y={0.85} />}
    </group>
  );
}
