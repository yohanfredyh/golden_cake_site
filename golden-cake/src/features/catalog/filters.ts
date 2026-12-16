import type { Occasion, Product } from "@/types/catalog";
import { occasionLabels } from "./constants";

export type SortOrder = "selection" | "prix-croissant" | "prix-decroissant";

export type CatalogFilters = {
  occasion: Occasion | null;
  sort: SortOrder;
};

export const sortLabels: Record<SortOrder, string> = {
  selection: "Notre sélection",
  "prix-croissant": "Prix croissant",
  "prix-decroissant": "Prix décroissant",
};

type RawParams = Record<string, string | string[] | undefined>;

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value;
}

/** Lit et valide les filtres depuis l'URL ; toute valeur inconnue est ignorée. */
export function parseCatalogFilters(params: RawParams): CatalogFilters {
  const occasion = first(params.occasion);
  const sort = first(params.tri);
  return {
    occasion: occasion && Object.hasOwn(occasionLabels, occasion) ? (occasion as Occasion) : null,
    sort: sort && Object.hasOwn(sortLabels, sort) ? (sort as SortOrder) : "selection",
  };
}

/** Construit la query string d'un état de filtres (valeurs par défaut omises). */
export function filtersToQuery(filters: CatalogFilters): string {
  const params = new URLSearchParams();
  if (filters.occasion) params.set("occasion", filters.occasion);
  if (filters.sort !== "selection") params.set("tri", filters.sort);
  const query = params.toString();
  return query ? `?${query}` : "";
}

export function applyCatalogFilters(products: Product[], filters: CatalogFilters): Product[] {
  const result = filters.occasion
    ? products.filter((p) => p.occasions.includes(filters.occasion as Occasion))
    : [...products];

  if (filters.sort === "prix-croissant") result.sort((a, b) => a.basePrice - b.basePrice);
  if (filters.sort === "prix-decroissant") result.sort((a, b) => b.basePrice - a.basePrice);
  if (filters.sort === "selection") result.sort((a, b) => Number(b.featured) - Number(a.featured));
  return result;
}

/** Occasions effectivement présentes dans une liste de produits (pour n'afficher que des filtres utiles). */
export function availableOccasions(products: Product[]): Occasion[] {
  const set = new Set(products.flatMap((p) => p.occasions));
  return (Object.keys(occasionLabels) as Occasion[]).filter((o) => set.has(o));
}
