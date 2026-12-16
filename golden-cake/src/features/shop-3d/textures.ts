import { getImageProps } from "next/image";
import { illustrations } from "@/lib/illustrations";
import type { Product } from "@/types/catalog";

/**
 * URL d'une version réduite (≈ 640 px, WebP/AVIF) de l'image produit, servie par
 * l'optimiseur d'images Next.js : textures légères pour les smartphones.
 */
export function textureUrlFor(product: Product): string {
  if (product.photoUrl) return product.photoUrl;
  const { props } = getImageProps({ src: illustrations[product.image].src, alt: "", width: 320 });
  return props.src;
}
