import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";

export default function NotFound() {
  return (
    <section className="flex flex-1 items-center py-24">
      <Container className="flex flex-col items-center gap-8">
        <SectionHeading
          as="h1"
          eyebrow="Erreur 404"
          title="Cette page s'est envolée"
          description="La page que vous cherchez n'existe pas ou a été déplacée."
        />
        <div className="flex flex-col gap-3 sm:flex-row">
          <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
          <ButtonLink href="/cake-toppers" variant="secondary">
            Voir nos créations
          </ButtonLink>
        </div>
      </Container>
    </section>
  );
}
