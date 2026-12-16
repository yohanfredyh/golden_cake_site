"use client";

import { AnimatePresence, motion } from "framer-motion";
import { DoorOpen, LayoutGrid } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GoldDivider } from "@/components/ui/layout-primitives";
import { useShopStore } from "./store";

/**
 * Écran d'accueil de la boutique : visible pendant le chargement, puis le
 * visiteur « pousse la porte ». La façade 3D est visible en transparence.
 */
export function ShopIntro() {
  const entered = useShopStore((s) => s.entered);
  const ready = useShopStore((s) => s.sceneReady);
  const enter = useShopStore((s) => s.enter);
  const setMode = useShopStore((s) => s.setMode);

  return (
    <AnimatePresence>
      {!entered && (
        <motion.div
          key="intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] } }}
          className={`absolute inset-0 z-30 flex items-end justify-center p-4 pb-10 transition-colors duration-1000 sm:items-center sm:pb-4 ${
            ready ? "bg-gradient-to-t from-cream/95 via-cream/40 to-transparent sm:bg-cream/30" : "bg-cream"
          }`}
        >
          <div className="flex max-w-lg flex-col items-center gap-5 rounded-[2rem] border border-sand/80 bg-ivory/90 px-6 py-8 text-center shadow-lift backdrop-blur-md sm:px-10">
            <p className="text-xs tracking-[0.3em] text-text-muted uppercase">Boutique virtuelle</p>
            <h1 className="font-display text-4xl leading-tight sm:text-5xl">Bienvenue chez Golden Cake</h1>
            <GoldDivider />
            <p className="text-sm leading-relaxed text-text-muted sm:text-base">
              Poussez la porte et promenez-vous entre nos présentoirs : cake toppers, impressions
              comestibles… Cliquez sur une création pour la découvrir et la personnaliser.
            </p>

            {ready ? (
              <Button size="lg" onClick={enter} autoFocus>
                <DoorOpen className="size-5" aria-hidden="true" />
                Entrer dans la boutique
              </Button>
            ) : (
              <div className="flex w-full max-w-xs flex-col items-center gap-2" role="status" aria-live="polite">
                <div className="h-1 w-full overflow-hidden rounded-full bg-sand">
                  <div className="h-full w-1/3 animate-[shop-loading_1.4s_ease-in-out_infinite] rounded-full bg-gold" />
                </div>
                <p className="text-xs text-text-muted">Préparation de la boutique…</p>
              </div>
            )}

            <button
              type="button"
              onClick={() => setMode("2d")}
              className="inline-flex items-center gap-1.5 text-xs text-text-muted underline underline-offset-4 hover:text-chocolate"
            >
              <LayoutGrid className="size-3.5" aria-hidden="true" />
              Préférer la version 2D (catalogue)
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
