"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CircleHelp, Home, LayoutGrid, Maximize, Minimize, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { useShopStore } from "./store";
import { zoneOrder, zones } from "./zones";

const iconButton =
  "flex size-11 items-center justify-center rounded-full border border-sand/80 bg-ivory/90 text-chocolate shadow-soft backdrop-blur transition-colors hover:bg-ivory";

function HelpPanel({ onClose }: { onClose: () => void }) {
  return (
    <motion.div
      role="dialog"
      aria-label="Comment se déplacer"
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      className="absolute top-16 right-3 z-30 w-[min(22rem,calc(100%-1.5rem))] rounded-card border border-sand bg-ivory/95 p-5 text-sm shadow-lift backdrop-blur sm:right-5"
    >
      <div className="mb-3 flex items-center justify-between">
        <p className="font-display text-lg">Se déplacer</p>
        <button type="button" onClick={onClose} aria-label="Fermer l'aide" className="rounded-full p-1 hover:bg-rose/60">
          <X className="size-4" />
        </button>
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
        <dt className="font-medium">Ordinateur</dt>
        <dd className="text-text-muted">Glisser pour regarder · molette pour zoomer · clic droit pour décaler</dd>
        <dt className="font-medium">Clavier</dt>
        <dd className="text-text-muted">Z Q S D, W A S D ou flèches pour marcher</dd>
        <dt className="font-medium">Mobile</dt>
        <dd className="text-text-muted">Un doigt pour regarder · deux doigts pour zoomer et décaler</dd>
        <dt className="font-medium">Avancer</dt>
        <dd className="text-text-muted">Cliquer ou toucher le sol</dd>
        <dt className="font-medium">Produits</dt>
        <dd className="text-text-muted">Cliquer un présentoir ou un cadre pour ouvrir sa fiche</dd>
      </dl>
    </motion.div>
  );
}

export function ShopHud({ onFullscreen, isFullscreen }: { onFullscreen: () => void; isFullscreen: boolean }) {
  const currentZone = useShopStore((s) => s.currentZone);
  const goToZone = useShopStore((s) => s.goToZone);
  const helpOpen = useShopStore((s) => s.helpOpen);
  const setHelpOpen = useShopStore((s) => s.setHelpOpen);
  const setMode = useShopStore((s) => s.setMode);
  const [showHint, setShowHint] = useState(true);
  const zone = zones[currentZone];

  useEffect(() => {
    const t = setTimeout(() => setShowHint(false), 7000);
    return () => clearTimeout(t);
  }, []);

  return (
    <>
      {/* Haut : position + actions */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-3 p-3 sm:p-5">
        <div
          aria-live="polite"
          className="pointer-events-auto max-w-[60%] rounded-2xl border border-sand/80 bg-ivory/90 px-4 py-2.5 shadow-soft backdrop-blur"
        >
          <p className="text-[0.65rem] tracking-[0.25em] text-text-muted uppercase">Vous êtes ici</p>
          <p className="font-display text-lg leading-tight">{zone.label}</p>
          <p className="hidden text-xs text-text-muted sm:block">{zone.description}</p>
        </div>
        <div className="pointer-events-auto flex gap-2">
          <button
            type="button"
            className={iconButton}
            onClick={() => setHelpOpen(!helpOpen)}
            aria-expanded={helpOpen}
            aria-label="Aide à la navigation"
          >
            <CircleHelp className="size-5" />
          </button>
          <button
            type="button"
            className={cn(iconButton, "max-sm:hidden")}
            onClick={onFullscreen}
            aria-label={isFullscreen ? "Quitter le plein écran" : "Plein écran"}
          >
            {isFullscreen ? <Minimize className="size-5" /> : <Maximize className="size-5" />}
          </button>
          <button type="button" className={iconButton} onClick={() => setMode("2d")} aria-label="Passer à la version 2D">
            <LayoutGrid className="size-5" />
          </button>
          <Link href="/" className={iconButton} aria-label="Quitter la boutique et revenir à l'accueil du site">
            <Home className="size-5" />
          </Link>
        </div>
      </div>

      <AnimatePresence>{helpOpen && <HelpPanel onClose={() => setHelpOpen(false)} />}</AnimatePresence>

      {/* Astuce de démarrage */}
      <AnimatePresence>
        {showHint && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 bottom-40 z-20 mx-auto w-fit max-w-[90%] rounded-full bg-chocolate/85 px-5 py-2 text-center text-xs text-ivory backdrop-blur sm:bottom-28"
          >
            Glissez pour regarder · Touchez le sol pour avancer · Touchez un présentoir pour le découvrir
          </motion.p>
        )}
      </AnimatePresence>

      {/* Bas : navigation entre espaces */}
      <nav
        aria-label="Espaces de la boutique"
        className="absolute inset-x-0 bottom-0 z-20 flex justify-center px-2 py-3 sm:p-5"
      >
        <ul className="flex max-w-full gap-0.5 overflow-x-auto rounded-full sm:gap-1 border border-sand/80 bg-ivory/90 p-1.5 shadow-lift backdrop-blur">
          {zoneOrder.map((id) => {
            const active = currentZone === id;
            return (
              <li key={id}>
                <button
                  type="button"
                  onClick={() => goToZone(id)}
                  aria-current={active ? "location" : undefined}
                  className={cn(
                    "rounded-full px-2.5 py-2 text-[0.8125rem] whitespace-nowrap transition-colors sm:px-5 sm:text-sm",
                    active ? "bg-chocolate text-ivory" : "text-chocolate hover:bg-rose/60",
                  )}
                >
                  {zones[id].shortLabel}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>
    </>
  );
}
