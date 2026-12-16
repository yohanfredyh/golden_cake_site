import { IllustrationImage } from "@/components/ui/illustration-image";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";

type Props = {
  product: Pick<Product, "name" | "image" | "photoUrl">;
  sizes: string;
  className?: string;
  imageClassName?: string;
  priority?: boolean;
};

/**
 * Photo réelle du produit si elle a été déposée dans l'administration,
 * sinon l'illustration provisoire (avec sa mention « Image d'illustration »).
 */
export function ProductImage({ product, sizes, className, imageClassName, priority }: Props) {
  if (!product.photoUrl) {
    return (
      <IllustrationImage name={product.image} sizes={sizes} className={className} imageClassName={imageClassName} priority={priority} />
    );
  }
  return (
    <div className={cn("relative overflow-hidden bg-sand/40", className)}>
      {/* Photo déjà redimensionnée au dépôt (2000 px max) et servie par Supabase Storage. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={product.photoUrl}
        alt={product.name}
        sizes={sizes}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        decoding="async"
        className={cn("absolute inset-0 size-full object-cover", imageClassName)}
      />
    </div>
  );
}
