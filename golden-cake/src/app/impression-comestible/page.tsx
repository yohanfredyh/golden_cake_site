import { Building2, Camera, FileImage, ImageIcon, Info, Smile, Type } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Reveal } from "@/components/motion/reveal";
import { IllustrationImage } from "@/components/ui/illustration-image";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { CatalogBrowser, CatalogBrowserSkeleton } from "@/features/catalog/catalog-browser";
import { QuoteForm } from "@/features/edible-print/quote-form";
import type { IllustrationKey } from "@/lib/illustrations";
import { getProductsByCategory } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Impression comestible sur gâteaux",
  description:
    "Impression comestible au format A4 : photos, logos, personnages et illustrations imprimés sur support alimentaire pour vos gâteaux au Sénégal. Demande de devis en ligne.",
  alternates: { canonical: "/impression-comestible" },
};

const subjects = [
  { icon: Camera, title: "Photos", text: "Portraits, souvenirs de famille, photos de couple." },
  { icon: Building2, title: "Logos", text: "Identité de marque pour vos événements professionnels." },
  { icon: Smile, title: "Personnages", text: "Illustrations et personnages fournis par vos soins." },
  { icon: Type, title: "Textes", text: "Messages et inscriptions pour accompagner l'image." },
];

const imageTips = [
  "Envoyez l'image dans sa meilleure qualité (évitez les captures d'écran et les images compressées).",
  "Pour une feuille A4 entière, une image d'environ 2 500 × 3 500 pixels donne un rendu net.",
  "Formats acceptés : JPG ou PNG.",
  "Vous devez disposer des droits d'utilisation des images fournies (logos, personnages, photos).",
];

const examples: IllustrationKey[] = ["gateauInscriptionAnniversaire", "gateauDeuxEtagesCouleurs", "gateauPastelParts"];

export default async function EdiblePrintPage({ searchParams }: PageProps<"/impression-comestible">) {
  const products = await getProductsByCategory("impression-comestible");

  return (
    <>
      <section className="bg-luxe-gradient py-16 sm:py-20">
        <Container className="flex flex-col gap-12">
          <SectionHeading
            as="h1"
            eyebrow="Savoir-faire"
            title="Impression comestible"
            description="Photos, logos, personnages et illustrations imprimés sur support alimentaire, pour transformer votre gâteau en souvenir."
          />
          <ul className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {subjects.map(({ icon: Icon, title, text }, i) => (
              <li key={title}>
                <Reveal delay={i * 0.06} className="flex h-full flex-col gap-2 rounded-2xl bg-ivory/80 p-5 backdrop-blur">
                  <Icon className="size-5" strokeWidth={1.5} aria-hidden="true" />
                  <p className="font-display text-lg">{title}</p>
                  <p className="text-sm text-text-muted">{text}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Format & dimensions */}
      <section aria-labelledby="format-title" className="py-20">
        <Container className="grid items-center gap-12 lg:grid-cols-2">
          <div className="flex flex-col gap-6">
            <SectionHeading
              id="format-title"
              align="left"
              eyebrow="Format & dimensions"
              title="Une feuille A4 comestible"
              description="Toutes nos impressions comestibles sont réalisées au format A4. Votre visuel peut occuper toute la feuille ou être découpé selon la forme de votre gâteau."
            />
            <div className="flex flex-col gap-3 rounded-card border border-sand bg-ivory p-6">
              <p className="flex items-center gap-2 font-medium">
                <FileImage className="size-4" aria-hidden="true" /> Conseils pour votre image
              </p>
              <ul className="flex flex-col gap-2 text-sm text-text-muted">
                {imageTips.map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span className="mt-2 size-1 shrink-0 rounded-full bg-deep-gold" aria-hidden="true" />
                    {tip}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Schéma de la feuille A4 à l'échelle (ratio 21 / 29,7) */}
          <figure className="mx-auto flex flex-col items-center gap-4">
            <div className="relative flex aspect-[210/297] w-56 items-center justify-center rounded-md border-2 border-chocolate/70 bg-ivory shadow-lift sm:w-64">
              <ImageIcon className="size-10 text-warm-gray" aria-hidden="true" />
              <span className="absolute -top-7 left-0 right-0 text-center text-sm">21 cm</span>
              <span className="absolute top-0 bottom-0 -right-14 flex items-center text-sm">29,7 cm</span>
            </div>
            <figcaption className="text-sm text-text-muted">Format A4 — 21 × 29,7 cm</figcaption>
          </figure>
        </Container>
      </section>

      {/* Produits */}
      <section aria-labelledby="produits-title" className="bg-ivory py-20">
        <Container className="flex flex-col gap-10">
          <SectionHeading id="produits-title" eyebrow="Nos impressions" title="Choisissez votre impression" />
          <Suspense fallback={<CatalogBrowserSkeleton />}>
            <CatalogBrowser products={products} basePath="/impression-comestible" searchParams={searchParams} />
          </Suspense>
        </Container>
      </section>

      {/* Exemples */}
      <section aria-labelledby="exemples-title" className="py-20">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            id="exemples-title"
            eyebrow="Inspiration"
            title="Exemples de réalisations"
            description="Images d'illustration en attendant nos propres photos."
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {examples.map((name) => (
              <li key={name}>
                <IllustrationImage name={name} sizes="(min-width: 640px) 33vw, 100vw" className="aspect-square rounded-card" />
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Devis */}
      <section id="devis" aria-labelledby="devis-title" className="pb-24">
        <Container>
          <div className="grid gap-10 rounded-[2rem] border border-sand bg-ivory p-6 shadow-soft sm:p-10 lg:grid-cols-[1fr_1.4fr]">
            <div className="flex flex-col gap-5">
              <SectionHeading
                id="devis-title"
                align="left"
                eyebrow="Sur mesure"
                title="Demande de devis"
                description="Grande quantité, visuel particulier, événement professionnel ? Décrivez votre besoin, nous vous répondons sur WhatsApp."
              />
              <p className="flex gap-3 rounded-2xl bg-rose/50 p-4 text-sm leading-relaxed">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Les couleurs affichées à l&apos;écran peuvent différer du rendu imprimé sur support
                alimentaire.
              </p>
            </div>
            <QuoteForm />
          </div>
        </Container>
      </section>
    </>
  );
}
