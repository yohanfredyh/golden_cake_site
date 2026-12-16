"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { normalizeSelections } from "@/features/cart/cart-logic";
import { useCartStore } from "@/features/cart/cart-store";
import { loadCartImage } from "@/features/cart/image-store";
import type { Product } from "@/types/catalog";
import { Configurator, newDraft, type Draft } from "./configurator";
import { withConfiguratorOptions } from "./configurator-options";
import { preparedFromStored } from "./prepare-image";

/**
 * Point d'entrée du configurateur : création libre, ou modification d'un
 * article du panier (`?modifier=<id>`) une fois le panier et son image relus.
 */
export function ConfiguratorEntry({
  products,
  initialSlugs,
  editItemId,
}: {
  products: Product[];
  initialSlugs: string[];
  editItemId: string | null;
}) {
  const hydrated = useCartStore((s) => s.hydrated);
  const item = useCartStore((s) => (editItemId ? s.items.find((i) => i.id === editItemId) : undefined));
  const [loaded, setLoaded] = useState<{ itemId: string; draft: Draft } | null>(null);

  const product = item ? products.find((p) => p.slug === item.slug) : undefined;

  useEffect(() => {
    if (!item || !product || loaded?.itemId === item.id) return;
    let cancelled = false;
    const enriched = withConfiguratorOptions(product);
    void (async () => {
      const stored = item.imageId ? await loadCartImage(item.imageId) : null;
      if (cancelled) return;
      setLoaded({
        itemId: item.id,
        draft: {
          ...newDraft(enriched),
          selections: normalizeSelections(enriched, item.selections),
          quantity: item.quantity,
          image: stored ? preparedFromStored(stored) : null,
          // L'image provient du panier : la certification a déjà été donnée.
          rights: Boolean(stored),
        },
      });
    })();
    return () => {
      cancelled = true;
    };
  }, [item, product, loaded?.itemId]);

  if (!editItemId) return <Configurator products={products} initialSlugs={initialSlugs} />;

  if (!hydrated || (item && product && !loaded)) {
    return <p className="py-10 text-center text-text-muted">Chargement de votre article…</p>;
  }

  if (!item || !product || !loaded) {
    return (
      <div className="flex flex-col items-center gap-4 py-10 text-center">
        <p>Cet article n&apos;est plus dans votre panier.</p>
        <Link href="/panier" className="font-medium underline decoration-gold underline-offset-4">
          Retour au panier
        </Link>
      </div>
    );
  }

  return (
    <Configurator
      key={item.id}
      products={products}
      initialSlugs={[product.slug]}
      initialDrafts={{ [product.slug]: loaded.draft }}
      editItemId={item.id}
    />
  );
}
