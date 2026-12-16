import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { IllustrationImage } from "@/components/ui/illustration-image";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";

const pillars = [
  { title: "Sur mesure", text: "Prénoms, âges, couleurs, photos : chaque détail est à votre image." },
  { title: "Soin du détail", text: "Des finitions soignées pour un rendu raffiné, à la hauteur de votre événement." },
  { title: "Proximité", text: "Un échange direct, par WhatsApp ou sur le site, du devis à la commande." },
];

export function BrandIntroSection() {
  return (
    <section aria-labelledby="maison-title" className="py-24 sm:py-32">
      <Container className="grid items-center gap-16 lg:grid-cols-2">
        <Reveal className="relative order-2 grid grid-cols-5 gap-4 lg:order-1">
          <IllustrationImage
            name="mariageRosesRoses"
            sizes="(min-width: 1024px) 30vw, 60vw"
            className="col-span-3 aspect-3/4 rounded-card shadow-soft"
          />
          <div className="col-span-2 flex flex-col gap-4 pt-16">
            <IllustrationImage
              name="cupcakesPastel"
              sizes="(min-width: 1024px) 20vw, 40vw"
              className="aspect-square rounded-card shadow-soft"
            />
            <div className="rounded-card bg-rose p-5">
              <p className="font-display text-lg leading-snug">Des créations qui racontent votre histoire.</p>
            </div>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="order-1 flex flex-col gap-8 lg:order-2">
          <SectionHeading
            id="maison-title"
            align="left"
            eyebrow="La maison"
            title="Golden Cake, l'élégance jusque dans les détails"
            description="Golden Cake crée des cake toppers personnalisés et réalise des impressions comestibles — photos, personnages, logos, illustrations — pour donner à chaque gâteau une touche unique. Particuliers comme professionnels, nous accompagnons vos anniversaires, mariages, baptêmes et événements."
          />
          <ul className="grid gap-5 sm:grid-cols-3">
            {pillars.map((p) => (
              <li key={p.title} className="border-t border-sand pt-4">
                <h3 className="text-lg">{p.title}</h3>
                <p className="mt-1 text-sm leading-relaxed text-text-muted">{p.text}</p>
              </li>
            ))}
          </ul>
          <ButtonLink href="/a-propos" variant="secondary" className="w-fit">
            Notre histoire
          </ButtonLink>
        </Reveal>
      </Container>
    </section>
  );
}
