import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ProductImage } from "@/components/ui/product-image";
import { formatXOF } from "@/lib/format";
import type { Product } from "@/types/catalog";
import { categoryLabels, productPath } from "./constants";

export function ProductCard({ product }: { product: Product }) {
  const href = productPath(product);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-sand/70 bg-ivory shadow-soft transition-[transform,box-shadow] duration-500 ease-luxe hover:-translate-y-1 hover:shadow-lift">
      <ProductImage
        product={product}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        className="aspect-4/5"
        imageClassName="transition-transform duration-700 ease-luxe group-hover:scale-105"
      />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <Badge variant={product.category === "cake-topper" ? "pink" : "gold"} className="w-fit">
          {categoryLabels[product.category]}
        </Badge>
        <h3 className="text-xl leading-snug">
          {/* Lien étendu à toute la carte */}
          <Link href={href} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <p className="text-sm leading-relaxed text-text-muted">{product.shortDescription}</p>
        <div className="mt-auto flex items-end justify-between gap-3 pt-2">
          <div>
            <p className="text-xs text-text-muted">À partir de</p>
            <p className="font-display text-lg">{formatXOF(product.basePrice)}</p>
            {product.priceIsProvisional && (
              <p className="text-[0.7rem] italic text-text-muted">Prix provisoire</p>
            )}
            {!product.available && (
              <p className="text-[0.7rem] font-medium text-red-800">Momentanément indisponible</p>
            )}
          </div>
          <span
            aria-hidden="true"
            className="flex size-10 items-center justify-center rounded-full border border-chocolate/20 transition-colors duration-300 group-hover:bg-chocolate group-hover:text-ivory"
          >
            <ArrowUpRight className="size-4" />
          </span>
        </div>
      </div>
    </article>
  );
}
