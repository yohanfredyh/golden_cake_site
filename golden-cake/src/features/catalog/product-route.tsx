import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Container } from "@/components/ui/layout-primitives";
import { illustrations } from "@/lib/illustrations";
import { getProductBySlug, getProductsByCategory } from "@/services/catalog";
import type { ProductCategory } from "@/types/catalog";
import { productPath } from "./constants";
import { ProductDetail } from "./product-detail";

type SlugParams = Promise<{ slug: string }>;

/**
 * Logique partagée des routes `/cake-toppers/[slug]` et `/impression-comestible/[slug]`.
 *
 * Le `slug` (donnée d'URL) est lu DANS un <Suspense> : la coquille de la page
 * reste commune à toutes les fiches et peut être préchargée une seule fois
 * (Partial Prefetching / navigations instantanées de Next.js 16).
 */

export async function productStaticParams(category: ProductCategory) {
  const products = await getProductsByCategory(category);
  return products.map((p) => ({ slug: p.slug }));
}

export async function productMetadata(category: ProductCategory, params: SlugParams): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(category, slug);
  if (!product) return { title: "Création introuvable", robots: { index: false } };
  const image = product.photoUrl ?? illustrations[product.image].src.src;
  return {
    title: product.name,
    description: product.shortDescription,
    alternates: { canonical: productPath(product) },
    openGraph: { title: product.name, description: product.shortDescription, images: [image] },
  };
}

async function ProductLoader({ category, params }: { category: ProductCategory; params: SlugParams }) {
  const { slug } = await params;
  const product = await getProductBySlug(category, slug);
  if (!product) notFound();
  return <ProductDetail product={product} />;
}

function ProductDetailSkeleton() {
  return (
    <Container aria-busy="true" aria-label="Chargement de la création" className="py-10 lg:py-14">
      <div className="mb-8 h-4 w-48 animate-pulse rounded bg-sand/60" />
      <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="aspect-4/5 animate-pulse rounded-card bg-sand/50" />
        <div className="flex flex-col gap-4">
          <div className="h-6 w-32 animate-pulse rounded-full bg-sand/60" />
          <div className="h-12 w-3/4 animate-pulse rounded bg-sand/60" />
          <div className="h-8 w-40 animate-pulse rounded bg-sand/50" />
          <div className="h-24 w-full animate-pulse rounded bg-sand/40" />
          <div className="mt-6 h-64 w-full animate-pulse rounded-card bg-sand/40" />
        </div>
      </div>
    </Container>
  );
}

export function ProductRoute({ category, params }: { category: ProductCategory; params: SlugParams }) {
  return (
    <Suspense fallback={<ProductDetailSkeleton />}>
      <ProductLoader category={category} params={params} />
    </Suspense>
  );
}
