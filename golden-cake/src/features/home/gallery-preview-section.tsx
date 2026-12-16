import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { IllustrationImage } from "@/components/ui/illustration-image";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { GalleryGrid } from "@/features/gallery/gallery-grid";
import type { IllustrationKey } from "@/lib/illustrations";
import { getGalleryItems } from "@/services/site-content";

const items: { name: IllustrationKey; ratio: string }[] = [
  { name: "figurinesMaries", ratio: "aspect-3/4" },
  { name: "gateauFloralRose", ratio: "aspect-square" },
  { name: "gateauFondantPresentoir", ratio: "aspect-3/5" },
  { name: "gateauPastelParts", ratio: "aspect-3/4" },
  { name: "gateauRoseBlanc", ratio: "aspect-4/5" },
  { name: "gateauVioletPlateauOr", ratio: "aspect-3/4" },
];

export async function GalleryPreviewSection() {
  // Vraies réalisations publiées dans l'administration ; à défaut, illustrations signalées comme telles.
  const real = await getGalleryItems(6);
  return (
    <section aria-labelledby="galerie-title" className="py-24 sm:py-32">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          id="galerie-title"
          eyebrow="Inspiration"
          title="Galerie de réalisations"
          description={
            real.length
              ? "Quelques-unes de nos créations récentes."
              : "Un aperçu de l'univers Golden Cake. Les visuels actuels sont des images d'illustration, bientôt remplacées par nos propres créations."
          }
        />
        {real.length > 0 ? (
          <GalleryGrid items={real} sizes="(min-width: 768px) 33vw, 50vw" />
        ) : (
        <ul className="columns-2 gap-4 md:columns-3 [&>li]:mb-4">
          {items.map((item, i) => (
            <li key={item.name} className="break-inside-avoid">
              <Reveal delay={(i % 3) * 0.08}>
                <IllustrationImage
                  name={item.name}
                  sizes="(min-width: 768px) 33vw, 50vw"
                  className={`${item.ratio} rounded-card shadow-soft`}
                  imageClassName="transition-transform duration-700 ease-luxe hover:scale-105"
                />
              </Reveal>
            </li>
          ))}
        </ul>
        )}
        <ButtonLink href="/galerie" variant="secondary" className="self-center">
          Voir toute la galerie
        </ButtonLink>
      </Container>
    </section>
  );
}
