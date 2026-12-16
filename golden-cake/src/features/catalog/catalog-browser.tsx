import { SearchX } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/motion/reveal";
import { ButtonLink } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/catalog";
import { occasionLabels } from "./constants";
import {
  applyCatalogFilters,
  availableOccasions,
  filtersToQuery,
  parseCatalogFilters,
  sortLabels,
  type CatalogFilters,
  type SortOrder,
} from "./filters";
import { ProductCard } from "./product-card";

type Props = {
  products: Product[];
  basePath: string;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function Chip({ href, active, children }: { href: string; active: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      scroll={false}
      aria-current={active ? "true" : undefined}
      className={cn(
        "rounded-full border px-4 py-2 text-sm transition-colors duration-300",
        active
          ? "border-chocolate bg-chocolate text-ivory"
          : "border-sand bg-ivory text-chocolate hover:border-chocolate/40",
      )}
    >
      {children}
    </Link>
  );
}

/**
 * Filtres + résultats. Lit `searchParams` (donnée d'URL) : doit être rendu dans
 * un <Suspense> pour préserver la coquille statique de la page (Cache Components).
 * Les filtres sont de simples liens : fonctionnent sans JavaScript et sont partageables.
 */
export async function CatalogBrowser({ products, basePath, searchParams }: Props) {
  const filters = parseCatalogFilters(await searchParams);
  const results = applyCatalogFilters(products, filters);
  const occasions = availableOccasions(products);
  const href = (next: Partial<CatalogFilters>) => `${basePath}${filtersToQuery({ ...filters, ...next })}`;

  return (
    <div className="flex flex-col gap-10">
      <div className="flex flex-col gap-5 border-y border-sand py-5 lg:flex-row lg:items-center lg:justify-between">
        <nav aria-label="Filtrer par occasion" className="flex flex-wrap gap-2">
          <Chip href={href({ occasion: null })} active={filters.occasion === null}>
            Toutes
          </Chip>
          {occasions.map((o) => (
            <Chip key={o} href={href({ occasion: o })} active={filters.occasion === o}>
              {occasionLabels[o]}
            </Chip>
          ))}
        </nav>
        <nav aria-label="Trier" className="flex flex-wrap items-center gap-2 text-sm">
          <span className="text-text-muted">Trier :</span>
          {(Object.keys(sortLabels) as SortOrder[]).map((s) => (
            <Link
              key={s}
              href={href({ sort: s })}
              scroll={false}
              aria-current={filters.sort === s ? "true" : undefined}
              className={cn(
                "rounded-full px-3 py-1.5 transition-colors",
                filters.sort === s ? "bg-rose font-medium" : "hover:bg-rose/50",
              )}
            >
              {sortLabels[s]}
            </Link>
          ))}
        </nav>
      </div>

      <p className="text-sm text-text-muted" aria-live="polite">
        {results.length} création{results.length > 1 ? "s" : ""}
        {filters.occasion && <> pour « {occasionLabels[filters.occasion]} »</>}
      </p>

      {results.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((product, i) => (
            <li key={product.id}>
              <Reveal delay={(i % 3) * 0.06} className="h-full">
                <ProductCard product={product} />
              </Reveal>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col items-center gap-4 rounded-card border border-dashed border-sand bg-ivory py-16 text-center">
          <SearchX className="size-8 text-warm-gray" aria-hidden="true" />
          <p>Aucune création ne correspond à ce filtre pour le moment.</p>
          <ButtonLink href={basePath} variant="secondary" size="sm">
            Voir toutes les créations
          </ButtonLink>
        </div>
      )}
    </div>
  );
}

export function CatalogBrowserSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-10">
      <div className="h-20 border-y border-sand" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="aspect-4/6 rounded-card bg-sand/40" />
        ))}
      </div>
    </div>
  );
}
