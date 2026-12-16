import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";
import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { GalleryGrid } from "@/features/gallery/gallery-grid";
import { getGalleryItems } from "@/services/site-content";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Un aperçu de nos réalisations pour vous inspirer.",
};

export default async function Page() {
  const items = await getGalleryItems();
  if (items.length === 0) {
    return (
      <ComingSoon
        title="Galerie"
        description="Un aperçu de nos réalisations pour vous inspirer."
        note="les photos de nos vraies réalisations seront ajoutées depuis l'espace d'administration."
      />
    );
  }
  return (
    <Container className="flex flex-col gap-12 py-14 sm:py-20">
      <SectionHeading
        as="h1"
        eyebrow="Nos réalisations"
        title="Galerie"
        description="Quelques créations Golden Cake, pour vous inspirer avant de personnaliser la vôtre."
      />
      <GalleryGrid items={items} sizes="(min-width: 768px) 33vw, 50vw" />
      <ButtonLink href="/personnalisation" className="self-center">
        Créer ma personnalisation
      </ButtonLink>
    </Container>
  );
}
