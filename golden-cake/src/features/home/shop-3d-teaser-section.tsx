import { Hand, Move3d, MousePointerClick } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container, GoldDivider } from "@/components/ui/layout-primitives";

const features = [
  { icon: Move3d, text: "Déplacez-vous librement dans la boutique" },
  { icon: MousePointerClick, text: "Cliquez sur un présentoir pour voir le produit" },
  { icon: Hand, text: "Navigation tactile sur smartphone" },
];

/** Façade stylisée de la boutique (illustration CSS, pas une capture 3D). */
function StorefrontIllustration() {
  return (
    <div aria-hidden="true" className="relative mx-auto aspect-4/3 w-full max-w-lg">
      {/* Bâtiment */}
      <div className="absolute inset-x-6 bottom-0 top-10 rounded-t-[2rem] border border-gold/50 bg-cream shadow-lift">
        {/* Enseigne */}
        <div className="absolute inset-x-10 -top-5 flex h-10 items-center justify-center rounded-full bg-chocolate font-display text-sm tracking-[0.35em] text-ivory ring-2 ring-gold/70">
          GOLDEN CAKE
        </div>
        {/* Vitrines + porte */}
        <div className="absolute inset-x-6 bottom-0 top-12 grid grid-cols-3 items-end gap-4">
          <div className="h-[70%] rounded-t-full border-4 border-deep-gold/70 bg-pink/60" />
          <div className="relative h-[85%] rounded-t-full border-4 border-deep-gold/70 bg-sand">
            <span className="absolute top-1/2 right-3 size-2 rounded-full bg-deep-gold" />
          </div>
          <div className="h-[70%] rounded-t-full border-4 border-deep-gold/70 bg-pink/60" />
        </div>
        {/* Auvent festonné */}
        <div className="absolute inset-x-4 top-7 flex">
          {Array.from({ length: 10 }).map((_, i) => (
            <span
              key={i}
              className={`h-4 flex-1 rounded-b-full ${i % 2 ? "bg-ivory" : "bg-pink"}`}
            />
          ))}
        </div>
      </div>
      {/* Sol */}
      <div className="absolute inset-x-0 -bottom-3 h-3 rounded-full bg-sand/60 blur-sm" />
    </div>
  );
}

export function Shop3DTeaserSection() {
  return (
    <section aria-labelledby="boutique-title" className="relative overflow-hidden bg-chocolate py-24 text-ivory sm:py-32">
      <div aria-hidden="true" className="absolute -top-40 left-1/2 size-[40rem] -translate-x-1/2 rounded-full bg-gold/10 blur-3xl" />
      <Container className="relative grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="flex flex-col items-center gap-6 text-center lg:items-start lg:text-left">
          <p className="text-xs font-medium tracking-[0.3em] text-pink uppercase">Expérience immersive</p>
          <h2 id="boutique-title" className="font-display text-4xl leading-tight text-ivory sm:text-5xl">
            Poussez la porte de notre boutique virtuelle
          </h2>
          <GoldDivider />
          <p className="max-w-lg leading-relaxed text-ivory/80">
            Explorez l&apos;univers Golden Cake en 3D : l&apos;accueil, l&apos;espace cake toppers et
            l&apos;atelier d&apos;impression comestible. Approchez-vous des présentoirs et découvrez nos
            créations comme si vous y étiez.
          </p>
          <ul className="flex flex-col gap-3 text-sm text-ivory/85">
            {features.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3">
                <Icon className="size-4 text-pink" aria-hidden="true" />
                {text}
              </li>
            ))}
          </ul>
          <ButtonLink href="/boutique-3d" size="lg" className="mt-2">
            Entrer dans la boutique
          </ButtonLink>
        </Reveal>
        <Reveal delay={0.15}>
          <StorefrontIllustration />
        </Reveal>
      </Container>
    </section>
  );
}
