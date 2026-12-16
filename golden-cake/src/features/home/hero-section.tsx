"use client";

import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { Box, Sparkles } from "lucide-react";
import { useRef } from "react";
import { ButtonLink } from "@/components/ui/button";
import { IllustrationImage } from "@/components/ui/illustration-image";
import { Container, GoldDivider } from "@/components/ui/layout-primitives";

const ease = [0.22, 1, 0.36, 1] as const;

export function HeroSection() {
  const ref = useRef<HTMLElement>(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  // Parallaxe légère : l'arche principale et le médaillon se déplacent à des vitesses différentes.
  const archY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : 80]);
  const medallionY = useTransform(scrollYProgress, [0, 1], [0, reduce ? 0 : -60]);

  return (
    <section
      ref={ref}
      aria-labelledby="hero-title"
      className="bg-luxe-gradient relative -mt-18 overflow-hidden pt-18"
    >
      {/* Ornements décoratifs */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 -right-32 size-96 rounded-full border border-gold/40" />
        <div className="absolute top-1/3 -left-24 size-64 rounded-full bg-pink/25 blur-3xl" />
      </div>

      <Container className="relative grid min-h-[calc(100svh-4.5rem)] items-center gap-14 py-16 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:py-20">
        <div className="flex flex-col items-center gap-7 text-center lg:items-start lg:text-left">
          <p
            style={{ animationDelay: "0.1s" }}
            className="animate-fade-up flex items-center gap-3 text-xs font-medium tracking-[0.3em] text-text-muted uppercase"
          >
            <span className="h-px w-8 bg-deep-gold/70" aria-hidden="true" />
            Cake toppers · Impression comestible
          </p>

          <h1
            id="hero-title"
            style={{ animationDelay: "0.2s" }}
            className="animate-fade-up font-display text-5xl leading-[1.05] sm:text-6xl xl:text-7xl"
          >
            L&apos;art de{" "}
            <span className="relative inline-block italic">
              sublimer
              <svg
                aria-hidden="true"
                viewBox="0 0 200 12"
                preserveAspectRatio="none"
                className="absolute -bottom-1 left-0 h-3 w-full text-gold"
              >
                <motion.path
                  d="M2 9 C 50 2, 150 2, 198 8"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="3"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ duration: 1.2, delay: 0.9, ease }}
                />
              </svg>
            </span>
            <br />
            vos gâteaux
          </h1>

          <p
            style={{ animationDelay: "0.35s" }}
            className="animate-fade-up max-w-xl text-base leading-relaxed text-text-muted sm:text-lg"
          >
            Cake toppers personnalisés et impressions comestibles pour vos anniversaires, mariages,
            baptêmes et événements au Sénégal. Chaque création est pensée pour votre moment.
          </p>

          <div
            style={{ animationDelay: "0.5s" }}
            className="animate-fade-up flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <ButtonLink href="/boutique-3d" size="lg">
              <Box className="size-4" aria-hidden="true" />
              Explorer la boutique 3D
            </ButtonLink>
            <ButtonLink href="/cake-toppers" variant="secondary" size="lg">
              Découvrir nos créations
            </ButtonLink>
          </div>

          <ul
            style={{ animationDelay: "0.65s" }}
            className="animate-fade-up flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-text-muted lg:justify-start"
          >
            {["Créations sur mesure", "Commande sur WhatsApp", "Prix en FCFA"].map((item) => (
              <li key={item} className="flex items-center gap-2">
                <span className="size-1.5 rotate-45 bg-gold" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        {/* Composition visuelle */}
        <div className="relative mx-auto w-full max-w-md lg:max-w-none">
          {/* Parallaxe (JS) sur le conteneur, entrée (CSS) sur l'enfant : pas de conflit de transform. */}
          <motion.div style={{ y: archY }} className="relative mx-auto aspect-3/4 w-[82%] max-w-md">
            <div className="animate-fade-up h-full w-full" style={{ animationDelay: "0.15s" }}>
              <div
                aria-hidden="true"
                className="absolute -inset-3 rounded-t-full rounded-b-3xl border border-gold/60"
              />
              <IllustrationImage
                name="topperCoupleMariage"
                priority
                sizes="(min-width: 1024px) 40vw, 80vw"
                className="h-full w-full rounded-t-full rounded-b-3xl shadow-lift"
              />
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 1, delay: 0.7, ease }}
            style={{ y: medallionY }}
            className="absolute bottom-6 -left-2 size-32 rounded-full border-4 border-ivory shadow-lift sm:size-40 lg:-left-6"
          >
            <IllustrationImage
              name="topperMonogrammeOr"
              sizes="160px"
              showNotice={false}
              className="h-full w-full rounded-full"
              imageClassName="object-[center_45%]"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 1, ease }}
            className="absolute top-10 -right-1 flex max-w-48 items-start gap-3 rounded-2xl border border-sand bg-ivory/95 p-4 shadow-lift backdrop-blur sm:right-0"
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-rose">
              <Sparkles className="size-4" aria-hidden="true" />
            </span>
            <p className="text-xs leading-snug">
              <span className="block font-display text-sm">100 % personnalisé</span>
              Prénom, âge, couleurs, photo…
            </p>
          </motion.div>
        </div>
      </Container>

      <GoldDivider className="relative justify-center pb-8" />
    </section>
  );
}
