import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";

/**
 * Page provisoire, CLAIREMENT identifiée comme telle, pour les rubriques
 * pas encore développées. Évite les liens morts (404) pendant le développement.
 */
export function ComingSoon({
  title,
  description,
  note,
}: {
  title: string;
  description: string;
  /** Ce qui manque pour terminer la page (affiché clairement au visiteur). */
  note: string;
}) {
  return (
    <section className="bg-luxe-gradient flex flex-1 items-center py-24">
      <Container className="flex flex-col items-center gap-8">
        <SectionHeading as="h1" eyebrow="Bientôt disponible" title={title} description={description} />
        <p className="rounded-full border border-dashed border-chocolate/30 bg-ivory/70 px-4 py-2 text-xs text-text-muted">
          Page provisoire : {note}
        </p>
        <ButtonLink href="/" variant="secondary">
          Retour à l&apos;accueil
        </ButtonLink>
      </Container>
    </section>
  );
}
