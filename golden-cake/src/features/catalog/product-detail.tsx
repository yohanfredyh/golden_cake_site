import { Check, Eye, Info } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { ButtonLink } from "@/components/ui/button";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ProductImage } from "@/components/ui/product-image";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { formatXOF } from "@/lib/format";
import { illustrations } from "@/lib/illustrations";
import { siteConfig } from "@/lib/site-config";
import { configuratorPath } from "@/features/configurator/configurator-message";
import { getRelatedProducts } from "@/services/catalog";
import type { Product } from "@/types/catalog";
import { categoryLabels, categoryPaths, occasionLabels, productPath } from "./constants";
import { ProductCard } from "./product-card";
import { ProductPurchasePanel } from "./product-purchase-panel";

const categoryTitles = {
  "cake-topper": "Cake Toppers",
  "impression-comestible": "Impression comestible",
} as const;

function ProductJsonLd({ product }: { product: Product }) {
  // Pas de bloc « offers » tant que les prix sont provisoires : on n'annonce
  // pas à Google un prix non confirmé.
  const data = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    category: categoryLabels[product.category],
    brand: { "@type": "Brand", name: siteConfig.name },
    url: new URL(productPath(product), siteConfig.url).toString(),
    image: product.photoUrl ?? new URL(illustrations[product.image].src.src, siteConfig.url).toString(),
    ...(product.priceIsProvisional
      ? {}
      : {
          offers: {
            "@type": "Offer",
            priceCurrency: siteConfig.currency,
            price: product.basePrice,
            availability: product.available ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
          },
        }),
  };
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export async function ProductDetail({ product }: { product: Product }) {
  const related = await getRelatedProducts(product, 3);

  return (
    <>
      <ProductJsonLd product={product} />
      <Container className="flex flex-col gap-8 py-10 lg:py-14">
        <Breadcrumbs
          items={[
            { label: categoryTitles[product.category], href: categoryPaths[product.category] },
            { label: product.name },
          ]}
        />

        <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="lg:sticky lg:top-24 lg:self-start">
            <ProductImage
              product={product}
              priority
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="aspect-4/5 rounded-card shadow-soft"
            />
          </div>

          <div className="flex flex-col gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap gap-2">
                <Badge variant={product.category === "cake-topper" ? "pink" : "gold"}>
                  {categoryLabels[product.category]}
                </Badge>
                {product.occasions.map((o) => (
                  <Badge key={o} variant="outline">
                    {occasionLabels[o]}
                  </Badge>
                ))}
              </div>
              <h1 className="font-display text-4xl leading-tight sm:text-5xl">{product.name}</h1>
              <p className="flex items-baseline gap-2">
                <span className="text-sm text-text-muted">À partir de</span>
                <span className="font-display text-2xl">{formatXOF(product.basePrice)}</span>
                {product.priceIsProvisional && (
                  <span className="text-xs text-text-muted italic">— prix provisoire</span>
                )}
              </p>
              <p className="leading-relaxed text-text-muted">{product.description}</p>
              <ul className="grid gap-2 text-sm sm:grid-cols-2">
                {product.details.map((d) => (
                  <li key={d} className="flex items-start gap-2">
                    <Check className="mt-0.5 size-4 shrink-0 text-deep-gold" aria-hidden="true" />
                    {d}
                  </li>
                ))}
              </ul>
            </div>

            <section aria-labelledby="perso-title" className="flex flex-col gap-6 border-t border-sand pt-8">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 id="perso-title" className="font-display text-2xl">
                  Personnalisez votre création
                </h2>
                {product.available && (
                  <ButtonLink href={configuratorPath(product.slug)} variant="secondary" size="sm">
                    <Eye className="size-4" aria-hidden="true" />
                    Voir l&apos;aperçu en direct
                  </ButtonLink>
                )}
              </div>
              {product.available ? (
                <ProductPurchasePanel product={product} />
              ) : (
                <p role="status" className="flex gap-3 rounded-2xl border border-sand bg-cream p-5 text-sm leading-relaxed">
                  <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                  Cette création est momentanément indisponible à la commande. Écrivez-nous sur WhatsApp (bouton
                  en bas de l&apos;écran) pour connaître sa date de retour ou une alternative.
                </p>
              )}
            </section>

            {product.category === "impression-comestible" && (
              <p className="flex gap-3 rounded-2xl bg-rose/50 p-4 text-sm leading-relaxed">
                <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                Vous pourrez nous envoyer votre image directement dans la conversation WhatsApp, ou la
                préparer dans le configurateur pour vérifier sa qualité. Les couleurs à l&apos;écran
                peuvent différer légèrement du rendu imprimé sur support alimentaire.
              </p>
            )}
          </div>
        </div>
      </Container>

      {related.length > 0 && (
        <section aria-labelledby="related-title" className="bg-ivory py-20">
          <Container className="flex flex-col gap-12">
            <SectionHeading id="related-title" eyebrow="Vous aimerez aussi" title="Créations similaires" />
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((p, i) => (
                <li key={p.id}>
                  <Reveal delay={i * 0.06} className="h-full">
                    <ProductCard product={p} />
                  </Reveal>
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
