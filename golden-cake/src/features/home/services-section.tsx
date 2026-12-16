import { ArrowRight, Palette, Printer, Sparkles, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";

type Service = {
  icon: LucideIcon;
  title: string;
  text: string;
  href: string;
  cta: string;
  items: string[];
};

const services: Service[] = [
  {
    icon: Sparkles,
    title: "Cake Toppers",
    text: "Des toppers personnalisés qui couronnent votre gâteau avec élégance.",
    href: "/cake-toppers",
    cta: "Voir les cake toppers",
    items: ["Prénom & âge", "Monogrammes", "Thèmes & personnages"],
  },
  {
    icon: Printer,
    title: "Impression comestible",
    text: "Vos photos, logos et illustrations imprimés sur supports alimentaires.",
    href: "/impression-comestible",
    cta: "Découvrir l'impression",
    items: ["Photos souvenirs", "Logos d'entreprise", "Bandes de contour"],
  },
  {
    icon: Palette,
    title: "Personnalisation",
    text: "Composez votre création : texte, couleurs, dimensions, image.",
    href: "/personnalisation",
    cta: "Personnaliser",
    items: ["Prévisualisation", "Choix des couleurs", "Import d'image"],
  },
];

export function ServicesSection() {
  return (
    <section aria-labelledby="services-title" className="bg-ivory py-24 sm:py-32">
      <Container className="flex flex-col gap-16">
        <SectionHeading
          id="services-title"
          eyebrow="Nos savoir-faire"
          title="Trois façons de sublimer vos gâteaux"
          description="Particuliers ou professionnels, trouvez la création qui correspond à votre événement."
        />
        <ul className="grid gap-6 md:grid-cols-3">
          {services.map((s, i) => (
            <li key={s.title}>
              <Reveal
                delay={i * 0.1}
                className="group relative flex h-full flex-col gap-5 rounded-card border border-sand bg-cream p-8 transition-[transform,box-shadow] duration-500 ease-luxe hover:-translate-y-1 hover:shadow-lift"
              >
                <span className="flex size-14 items-center justify-center rounded-full bg-pink/50 transition-colors duration-500 group-hover:bg-gold">
                  <s.icon className="size-6" strokeWidth={1.5} aria-hidden="true" />
                </span>
                <h3 className="text-2xl">{s.title}</h3>
                <p className="text-sm leading-relaxed text-text-muted">{s.text}</p>
                <ul className="flex flex-col gap-2 text-sm">
                  {s.items.map((item) => (
                    <li key={item} className="flex items-center gap-2">
                      <span className="size-1 rounded-full bg-deep-gold" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
                <Link
                  href={s.href}
                  className="mt-auto inline-flex items-center gap-2 pt-2 text-sm font-medium after:absolute after:inset-0"
                >
                  {s.cta}
                  <ArrowRight
                    className="size-4 transition-transform duration-300 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Reveal>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
