import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { siteConfig } from "@/lib/site-config";

export type Crumb = { label: string; href?: string };

/** Fil d'Ariane accessible + données structurées BreadcrumbList (SEO). */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const all: Crumb[] = [{ label: "Accueil", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: c.label,
      ...(c.href ? { item: new URL(c.href, siteConfig.url).toString() } : {}),
    })),
  };

  return (
    <nav aria-label="Fil d'Ariane" className="text-xs text-text-muted">
      <ol className="flex flex-wrap items-center gap-1.5">
        {all.map((c, i) => {
          const last = i === all.length - 1;
          return (
            <li key={`${c.label}-${i}`} className="flex items-center gap-1.5">
              {c.href && !last ? (
                <Link href={c.href} className="hover:text-chocolate hover:underline">
                  {c.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="text-chocolate">
                  {c.label}
                </span>
              )}
              {!last && <ChevronRight className="size-3" aria-hidden="true" />}
            </li>
          );
        })}
      </ol>
      <script
        type="application/ld+json"
        // JSON statique construit côté serveur, sans donnée utilisateur.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
    </nav>
  );
}
