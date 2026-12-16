import { cacheLife, cacheTag } from "next/cache";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import { createPublicClient } from "@/lib/supabase/public";
import type { Product, ProductCategory } from "@/types/catalog";
import { rowToProduct, toOverrides } from "./product-mapper";

/**
 * Accès au catalogue.
 * - Supabase configuré : produits publiés de la base (modifiables depuis /admin).
 * - Sinon : catalogue provisoire local (prix marqués « provisoires »).
 * Après une modification dans l'administration, le tag « products » est invalidé.
 */

async function loadProducts(): Promise<Product[]> {
  const supabase = createPublicClient();
  if (!supabase) return provisionalProducts;

  const [products, prices] = await Promise.all([
    supabase
      .from("products")
      .select(
        "id, slug, category, name, short_description, description, details, occasions, fields, base_price, price_is_provisional, illustration, photo_path, featured, available",
      )
      .eq("published", true)
      .order("sort_order")
      .order("created_at"),
    supabase.from("option_prices").select("option_id, choice_value, price_delta"),
  ]);
  if (products.error) throw new Error(`Lecture du catalogue impossible : ${products.error.message}`);
  if (prices.error) throw new Error(`Lecture des suppléments impossible : ${prices.error.message}`);

  const overrides = toOverrides(prices.data);
  return products.data.map((row) => rowToProduct(row, overrides)).filter((p): p is Product => p !== null);
}

export async function getAllProducts(): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return loadProducts();
}

export async function getFeaturedProducts(limit = 6): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return (await loadProducts()).filter((p) => p.featured).slice(0, limit);
}

export async function getProductsByCategory(category: ProductCategory): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  return (await loadProducts()).filter((p) => p.category === category);
}

export async function getProductBySlug(
  category: ProductCategory,
  slug: string,
): Promise<Product | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("products", `product:${slug}`);
  return (await loadProducts()).find((p) => p.category === category && p.slug === slug) ?? null;
}

/** Produits de la même catégorie partageant au moins une occasion, puis les autres. */
export async function getRelatedProducts(product: Product, limit = 3): Promise<Product[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("products");
  const others = (await loadProducts()).filter(
    (p) => p.category === product.category && p.id !== product.id,
  );
  const shares = (p: Product) => p.occasions.some((o) => product.occasions.includes(o));
  return [...others.filter(shares), ...others.filter((p) => !shares(p))].slice(0, limit);
}
