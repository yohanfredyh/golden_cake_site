import type { Occasion, ProductCategory } from "@/types/catalog";

export const categoryLabels: Record<ProductCategory, string> = {
  "cake-topper": "Cake Topper",
  "impression-comestible": "Impression comestible",
};

/** Page catalogue correspondant à chaque catégorie. */
export const categoryPaths: Record<ProductCategory, string> = {
  "cake-topper": "/cake-toppers",
  "impression-comestible": "/impression-comestible",
};

export function productPath(product: { category: ProductCategory; slug: string }): string {
  return `${categoryPaths[product.category]}/${product.slug}`;
}

export const occasionLabels: Record<Occasion, string> = {
  anniversaire: "Anniversaire",
  mariage: "Mariage",
  bapteme: "Baptême",
  evenement: "Événement",
  professionnel: "Professionnel",
};
