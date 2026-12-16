import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { ProductCard } from "@/features/catalog/product-card";
import { getFeaturedProducts } from "@/services/catalog";

export async function FeaturedProductsSection() {
  const products = await getFeaturedProducts(6);
  if (products.length === 0) return null;

  const hasProvisionalPrices = products.some((p) => p.priceIsProvisional);

  return (
    <section aria-labelledby="populaires-title" className="py-24 sm:py-32">
      <Container className="flex flex-col gap-14">
        <SectionHeading
          id="populaires-title"
          eyebrow="Les plus demandés"
          title="Nos créations populaires"
          description="Une sélection de nos créations les plus appréciées, toutes personnalisables."
        />
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product, i) => (
            <li key={product.id}>
              <Reveal delay={(i % 3) * 0.08} className="h-full">
                <ProductCard product={product} />
              </Reveal>
            </li>
          ))}
        </ul>
        <div className="flex flex-col items-center gap-4">
          {hasProvisionalPrices && (
            <p className="text-center text-xs text-text-muted italic">
              Prix indicatifs provisoires, en attente de confirmation par Golden Cake.
            </p>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <ButtonLink href="/cake-toppers">Tous les cake toppers</ButtonLink>
            <ButtonLink href="/impression-comestible" variant="secondary">
              L&apos;impression comestible
            </ButtonLink>
          </div>
        </div>
      </Container>
    </section>
  );
}
