import { z } from "zod";
import { computeUnitPrice, getDefaultSelections } from "@/features/catalog/pricing";
import { buildSelectionSchema } from "@/features/catalog/selection-schema";
import { withConfiguratorOptions } from "@/features/configurator/configurator-options";
import type { OptionSelections, Product } from "@/types/catalog";

/**
 * Logique du panier (pure, testable).
 *
 * Sécurité : le panier stocké dans le navigateur ne contient JAMAIS de prix.
 * Les prix sont toujours recalculés à partir du catalogue, et chaque article
 * est revalidé (produit existant, options valides) à chaque affichage.
 */

export const CART_LIMITS = { maxItems: 30, maxQuantity: 99 } as const;

export const cartItemSchema = z.object({
  id: z.string().min(1).max(64),
  slug: z.string().min(1).max(120),
  selections: z.record(z.string().max(40), z.string().max(200)),
  quantity: z.number().int().min(1).max(CART_LIMITS.maxQuantity),
  /** Image d'impression conservée localement (IndexedDB). */
  imageId: z.string().max(64).optional(),
  addedAt: z.number(),
});

export type CartItem = z.infer<typeof cartItemSchema>;

/** Relit un panier stocké : les articles corrompus ou en trop sont ignorés. */
export function sanitizeStoredItems(raw: unknown): CartItem[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((entry) => cartItemSchema.safeParse(entry))
    .filter((r) => r.success)
    .map((r) => r.data)
    .slice(0, CART_LIMITS.maxItems);
}

/** Ne garde que les options connues du produit et complète les valeurs par défaut. */
export function normalizeSelections(product: Product, selections: OptionSelections): OptionSelections {
  const normalized = getDefaultSelections(product);
  for (const option of product.options) {
    const value = selections[option.id];
    if (typeof value === "string") normalized[option.id] = value;
  }
  return normalized;
}

export type CartLineStatus = "ok" | "indisponible" | "a-verifier";

export type CartLine = {
  item: CartItem;
  /** Produit enrichi des options du configurateur, ou null s'il n'existe plus. */
  product: Product | null;
  selections: OptionSelections;
  unitPrice: number;
  status: CartLineStatus;
  /** Impression sans image jointe : l'image sera envoyée sur WhatsApp. */
  missingImage: boolean;
};

export function resolveCartLines(items: CartItem[], products: Product[]): CartLine[] {
  const bySlug = new Map(products.map((p) => [p.slug, p]));
  return items.map((item) => {
    const base = bySlug.get(item.slug);
    if (!base) {
      return { item, product: null, selections: item.selections, unitPrice: 0, status: "indisponible", missingImage: false };
    }
    if (!base.available) {
      const product = withConfiguratorOptions(base);
      const selections = normalizeSelections(product, item.selections);
      return { item, product, selections, unitPrice: computeUnitPrice(product, selections), status: "indisponible", missingImage: false };
    }
    const product = withConfiguratorOptions(base);
    const selections = normalizeSelections(product, item.selections);
    const valid = buildSelectionSchema(product.options).safeParse(selections).success;
    return {
      item,
      product,
      selections,
      unitPrice: computeUnitPrice(product, selections),
      status: valid ? "ok" : "a-verifier",
      missingImage: product.category === "impression-comestible" && !item.imageId,
    };
  });
}

/** Totaux calculés sur les seuls articles commandables. */
export function cartTotals(lines: CartLine[]) {
  const orderable = lines.filter((l) => l.status === "ok");
  return {
    orderable,
    blocked: lines.length - orderable.length,
    count: orderable.reduce((n, l) => n + l.item.quantity, 0),
    subtotal: orderable.reduce((sum, l) => sum + l.unitPrice * l.item.quantity, 0),
  };
}

/** Identifiant aléatoire (référence d'article ou d'image). */
export function randomId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
