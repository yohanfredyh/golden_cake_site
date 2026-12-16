"use client";

import { domAnimation, LazyMotion, MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { CartHydrator } from "@/features/cart/cart-hydrator";

/**
 * Fournisseurs globaux côté client. Respecte « réduire les animations » du système.
 * `LazyMotion` + composants `m` : seules les fonctions d'animation utilisées
 * (animations, transitions de sortie, apparition au défilement) sont chargées.
 */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <CartHydrator />
        {children}
      </MotionConfig>
    </LazyMotion>
  );
}
