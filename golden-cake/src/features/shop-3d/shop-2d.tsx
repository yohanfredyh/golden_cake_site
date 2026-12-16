"use client";

import { Box, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { ProductCard } from "@/features/catalog/product-card";
import type { Product } from "@/types/catalog";
import { zones } from "./zones";

/**
 * Version 2D de la boutique : même contenu, sans WebGL.
 * Utilisée si l'appareil ne gère pas la 3D, en cas d'erreur, ou sur choix du visiteur.
 */
export function Shop2D({
  products,
  reason,
  canRetry3D,
  onRetry3D,
}: {
  products: Product[];
  reason: string | null;
  canRetry3D: boolean;
  onRetry3D: () => void;
}) {
  const sections = [
    { zone: zones["cake-toppers"], items: products.filter((p) => p.category === "cake-topper") },
    { zone: zones.impression, items: products.filter((p) => p.category === "impression-comestible") },
  ];

  return (
    <div className="bg-luxe-gradient py-14">
      <Container className="flex flex-col gap-14">
        <div className="flex flex-col items-center gap-6">
          <SectionHeading
            as="h1"
            eyebrow="Boutique Golden Cake"
            title="La boutique en version 2D"
            description="Parcourez les espaces de notre boutique et découvrez nos créations."
          />
          {reason && (
            <p role="status" className="flex max-w-xl items-start gap-3 rounded-2xl border border-sand bg-ivory p-4 text-sm">
              <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {reason} Le catalogue reste entièrement accessible ci-dessous.
            </p>
          )}
          {canRetry3D && (
            <Button variant="secondary" onClick={onRetry3D}>
              <Box className="size-4" aria-hidden="true" />
              Revenir à la boutique 3D
            </Button>
          )}
        </div>

        {sections.map(({ zone, items }) => (
          <section key={zone.id} aria-labelledby={`zone-${zone.id}`} className="flex flex-col gap-8">
            <div className="flex flex-col gap-1 border-b border-sand pb-4">
              <h2 id={`zone-${zone.id}`} className="font-display text-3xl">
                {zone.label}
              </h2>
              <p className="text-text-muted">{zone.description}</p>
            </div>
            <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((product) => (
                <li key={product.id}>
                  <ProductCard product={product} />
                </li>
              ))}
            </ul>
          </section>
        ))}
      </Container>
    </div>
  );
}
