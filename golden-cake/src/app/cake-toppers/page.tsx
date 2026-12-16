import { Layers, Ruler, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { CatalogBrowser, CatalogBrowserSkeleton } from "@/features/catalog/catalog-browser";
import { getProductsByCategory } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Cake Toppers personnalisés",
  description:
    "Cake toppers personnalisés en carton et carton pailleté pour anniversaires, mariages, baptêmes et événements au Sénégal. Prénom, âge, toutes les couleurs et tous les motifs.",
  alternates: { canonical: "/cake-toppers" },
};

const highlights = [
  { icon: Layers, title: "Carton ou carton pailleté", text: "Deux finitions pour s'accorder à votre gâteau." },
  { icon: Sparkles, title: "Entièrement personnalisable", text: "Prénom, âge, initiales, date, toutes les couleurs et tous les motifs." },
  { icon: Ruler, title: "Plusieurs dimensions", text: "De 12 à 25 cm de large, du petit gâteau à la pièce montée." },
];

export default async function CakeToppersPage({ searchParams }: PageProps<"/cake-toppers">) {
  const products = await getProductsByCategory("cake-topper");

  return (
    <>
      <section className="bg-luxe-gradient py-16 sm:py-20">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            as="h1"
            eyebrow="Catalogue"
            title="Cake Toppers"
            description="Des toppers personnalisés pour couronner vos gâteaux d'anniversaire, de mariage, de baptême ou d'entreprise."
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl bg-ivory/80 p-4 backdrop-blur">
                <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="py-14">
        <Suspense fallback={<CatalogBrowserSkeleton />}>
          <CatalogBrowser products={products} basePath="/cake-toppers" searchParams={searchParams} />
        </Suspense>
      </Container>

      <section className="pb-24">
        <Container>
          <div className="flex flex-col items-center gap-5 rounded-card border border-sand bg-ivory p-10 text-center">
            <h2 className="font-display text-3xl">Un modèle sur mesure ?</h2>
            <p className="max-w-xl text-text-muted">
              Vous avez une idée précise qui ne figure pas au catalogue ? Décrivez-la nous, nous
              l&apos;étudions avec plaisir.
            </p>
            <ButtonLink href="/contact" variant="secondary">
              Nous contacter
            </ButtonLink>
          </div>
        </Container>
      </section>
    </>
  );
}
