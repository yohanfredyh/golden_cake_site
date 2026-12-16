"use client";

import { createContext, useContext, useEffect, useMemo, type ReactNode } from "react";
import * as THREE from "three";
import { brandColors, shop3DColors } from "@/styles/tokens";

/**
 * Matériaux partagés de la boutique (un seul exemplaire de chaque, réutilisé
 * par tous les objets : moins de mémoire GPU et de changements d'état).
 * Couleurs strictement issues de la charte (shop3DColors).
 */
function createMaterials() {
  const std = (params: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(params);

  return {
    // Palette imposée de la boutique 3D
    wall: std({ color: shop3DColors.walls, roughness: 0.92 }),
    floor: std({ color: shop3DColors.floor, roughness: 0.75 }),
    counter: std({ color: shop3DColors.counters, roughness: 0.4 }),
    display: std({ color: shop3DColors.displays, metalness: 0.55, roughness: 0.32 }),
    decoration: std({ color: shop3DColors.decorations, roughness: 0.65 }),
    signage: std({ color: shop3DColors.signage, roughness: 0.55 }),
    metal: std({ color: shop3DColors.metal, metalness: 0.95, roughness: 0.22 }),

    // Dérivés pour le décor (teintes de la charte secondaire)
    rose: std({ color: brandColors.champagneRose, roughness: 0.7 }),
    nude: std({ color: brandColors.nudePink, roughness: 0.6 }),
    ivoryMatte: std({ color: brandColors.ivoryWhite, roughness: 0.85 }),
    glass: std({
      color: "#ffffff",
      roughness: 0.05,
      metalness: 0.2,
      transparent: true,
      opacity: 0.16,
      depthWrite: false,
      envMapIntensity: 1.6,
    }),
    windowGlass: std({
      color: shop3DColors.decorations,
      roughness: 0.1,
      metalness: 0.3,
      transparent: true,
      opacity: 0.35,
      depthWrite: false,
    }),
    warmLight: std({ color: "#FFF8EC", emissive: "#FFE2B3", emissiveIntensity: 2.2, roughness: 0.4 }),

    // Glaçages des gâteaux
    frostingIvory: std({ color: brandColors.ivoryWhite, roughness: 0.55 }),
    frostingPink: std({ color: shop3DColors.decorations, roughness: 0.55 }),
    frostingRose: std({ color: brandColors.champagneRose, roughness: 0.55 }),
    frostingCream: std({ color: brandColors.vanillaCream, roughness: 0.55 }),
    frostingChocolate: std({ color: brandColors.chocolateBrown, roughness: 0.5 }),
    pearl: std({ color: brandColors.ivoryWhite, metalness: 0.35, roughness: 0.25 }),

    // Finitions « carton pailleté » des toppers
    glitterGold: std({ color: shop3DColors.displays, metalness: 1, roughness: 0.28, emissive: "#3a2a10", emissiveIntensity: 0.25 }),
    glitterSilver: std({ color: "#D9D9DC", metalness: 1, roughness: 0.25 }),
    glitterPink: std({ color: shop3DColors.decorations, metalness: 0.75, roughness: 0.3, emissive: "#3a1d22", emissiveIntensity: 0.2 }),
  };
}

export type ShopMaterials = ReturnType<typeof createMaterials>;

const MaterialsContext = createContext<ShopMaterials | null>(null);

export function MaterialsProvider({ children }: { children: ReactNode }) {
  const materials = useMemo(() => createMaterials(), []);
  useEffect(() => () => Object.values(materials).forEach((m) => m.dispose()), [materials]);
  return <MaterialsContext.Provider value={materials}>{children}</MaterialsContext.Provider>;
}

export function useMaterials(): ShopMaterials {
  const ctx = useContext(MaterialsContext);
  if (!ctx) throw new Error("useMaterials doit être utilisé dans <MaterialsProvider>");
  return ctx;
}
