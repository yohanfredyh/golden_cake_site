"use client";

import { MotionConfig } from "framer-motion";
import type { ReactNode } from "react";
import { CartHydrator } from "@/features/cart/cart-hydrator";

/** Fournisseurs globaux côté client. Respecte « réduire les animations » du système. */
export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <CartHydrator />
      {children}
    </MotionConfig>
  );
}
