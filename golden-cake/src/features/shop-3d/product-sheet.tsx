"use client";

import { ArrowUpRight, X } from "lucide-react";
import Link from "next/link";
import { configuratorPath } from "@/features/configurator/configurator-message";
import { useEffect, useRef } from "react";
import { Badge } from "@/components/ui/badge";
import { IllustrationImage } from "@/components/ui/illustration-image";
import { categoryLabels, occasionLabels, productPath } from "@/features/catalog/constants";
import { ProductPurchasePanel } from "@/features/catalog/product-purchase-panel";
import { formatXOF } from "@/lib/format";
import type { Product } from "@/types/catalog";
import { useShopStore } from "./store";

/**
 * Fiche produit ouverte depuis un présentoir 3D.
 * <dialog> natif : piège du focus, touche Échap et retour du focus gérés par le navigateur.
 */
export function ProductSheet({ products }: { products: Product[] }) {
  const selectedSlug = useShopStore((s) => s.selectedSlug);
  const closeProduct = useShopStore((s) => s.closeProduct);
  const ref = useRef<HTMLDialogElement>(null);
  const product = products.find((p) => p.slug === selectedSlug) ?? null;

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (product && !dialog.open) dialog.showModal();
    if (!product && dialog.open) dialog.close();
  }, [product]);

  return (
    <dialog
      ref={ref}
      onClose={closeProduct}
      onClick={(e) => {
        // Clic sur le fond (en dehors du panneau) = fermeture
        if (e.target === e.currentTarget) closeProduct();
      }}
      aria-labelledby="sheet-title"
      className="fixed inset-0 m-0 ml-auto h-dvh max-h-none w-full max-w-xl overflow-hidden bg-transparent p-0 backdrop:bg-chocolate/25 backdrop:backdrop-blur-[2px] max-sm:mt-auto max-sm:h-[88dvh] max-sm:max-w-none"
    >
      {product && (
        <div className="flex h-full flex-col overflow-y-auto bg-cream shadow-lift max-sm:rounded-t-[1.75rem] sm:rounded-l-[1.75rem]">
          <div className="sticky top-0 z-10 flex items-center justify-between border-b border-sand bg-cream/95 px-5 py-3 backdrop-blur">
            <p className="text-xs tracking-[0.25em] text-text-muted uppercase">Fiche produit</p>
            <button
              type="button"
              onClick={closeProduct}
              aria-label="Fermer la fiche et revenir à la boutique"
              className="flex size-10 items-center justify-center rounded-full hover:bg-rose/60"
            >
              <X className="size-5" />
            </button>
          </div>

          <div className="flex flex-col gap-6 p-5 sm:p-7">
            <IllustrationImage
              name={product.image}
              sizes="(min-width: 640px) 36rem, 100vw"
              className="aspect-4/3 rounded-card"
            />
            <div className="flex flex-col gap-3">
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
              <h2 id="sheet-title" className="font-display text-3xl leading-tight">
                {product.name}
              </h2>
              <p className="flex items-baseline gap-2">
                <span className="text-sm text-text-muted">À partir de</span>
                <span className="font-display text-2xl">{formatXOF(product.basePrice)}</span>
                {product.priceIsProvisional && <span className="text-xs text-text-muted italic">— prix provisoire</span>}
              </p>
              <p className="leading-relaxed text-text-muted">{product.description}</p>
            </div>

            <ProductPurchasePanel key={product.id} product={product} />

            <div className="flex flex-wrap justify-center gap-x-6 gap-y-2">
              <Link
                href={configuratorPath(product.slug)}
                className="inline-flex items-center gap-1.5 text-sm underline decoration-gold underline-offset-4 hover:decoration-chocolate"
              >
                Aperçu en direct <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
              <Link
                href={productPath(product)}
                className="inline-flex items-center gap-1.5 text-sm underline decoration-gold underline-offset-4 hover:decoration-chocolate"
              >
                Voir la fiche complète <ArrowUpRight className="size-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
