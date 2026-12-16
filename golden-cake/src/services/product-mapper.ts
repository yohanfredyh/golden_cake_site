import { buildProductOptions, type OptionPriceOverrides } from "@/features/catalog/fields";
import { illustrations, type IllustrationKey } from "@/lib/illustrations";
import { buckets, publicStorageUrl } from "@/lib/supabase/env";
import type { Occasion, Product, ProductCategory } from "@/types/catalog";

/** Ligne de la table `products` (colonnes utilisées par le site). */
export type ProductRow = {
  id: string;
  slug: string;
  category: string;
  name: string;
  short_description: string;
  description: string;
  details: string[];
  occasions: string[];
  fields: string[];
  base_price: number;
  price_is_provisional: boolean;
  illustration: string;
  photo_path: string | null;
  featured: boolean;
  available: boolean;
};

export type OptionPriceRow = { option_id: string; choice_value: string; price_delta: number };

const categories: ProductCategory[] = ["cake-topper", "impression-comestible"];
const occasions: Occasion[] = ["anniversaire", "mariage", "bapteme", "evenement", "professionnel"];
export const DEFAULT_ILLUSTRATION: IllustrationKey = "gateauRoseBlanc";

export function isIllustrationKey(value: string): value is IllustrationKey {
  return Object.hasOwn(illustrations, value);
}

export function toOverrides(rows: OptionPriceRow[]): OptionPriceOverrides {
  const overrides: OptionPriceOverrides = {};
  for (const row of rows) (overrides[row.option_id] ??= {})[row.choice_value] = row.price_delta;
  return overrides;
}

/** Convertit une ligne de la base en produit ; ignore les lignes incohérentes. */
export function rowToProduct(row: ProductRow, overrides: OptionPriceOverrides): Product | null {
  const category = categories.find((c) => c === row.category);
  if (!category) return null;
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category,
    occasions: occasions.filter((o) => row.occasions.includes(o)),
    shortDescription: row.short_description,
    description: row.description,
    details: row.details,
    basePrice: row.base_price,
    priceIsProvisional: row.price_is_provisional,
    image: isIllustrationKey(row.illustration) ? row.illustration : DEFAULT_ILLUSTRATION,
    photoUrl: publicStorageUrl(buckets.productImages, row.photo_path),
    featured: row.featured,
    available: row.available,
    options: buildProductOptions(category, row.fields, overrides),
  };
}
