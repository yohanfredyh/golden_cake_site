"use client";

import { printLayout } from "@/features/configurator/configurator-options";
import { PrintPreview } from "@/features/configurator/print-preview";
import { TopperPreview } from "@/features/configurator/topper-preview";
import type { CartLine } from "./cart-logic";

/** Miniature fidèle à la personnalisation de l'article (aperçu topper ou impression). */
export function CartLinePreview({ line, imageUrl }: { line: CartLine; imageUrl?: string }) {
  if (!line.product) {
    return <div aria-hidden="true" className="aspect-square w-full rounded-2xl bg-sand/50" />;
  }
  const { orientation, fit } = printLayout(line.selections);
  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-ivory" aria-hidden="true">
      {line.product.category === "impression-comestible" ? (
        <PrintPreview imageUrl={imageUrl ?? null} orientation={orientation} fit={fit} text={line.selections.texte ?? ""} />
      ) : (
        <TopperPreview product={line.product} selections={line.selections} />
      )}
    </div>
  );
}
