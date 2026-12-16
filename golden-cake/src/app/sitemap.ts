import type { MetadataRoute } from "next";
import { productPath } from "@/features/catalog/constants";
import { siteConfig } from "@/lib/site-config";
import { getAllProducts } from "@/services/catalog";

/** Plan du site pour les moteurs de recherche (pages publiques et produits publiés). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const url = (path: string) => new URL(path, siteConfig.url).toString();
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/boutique-3d", priority: 0.9 },
    { path: "/cake-toppers", priority: 0.9 },
    { path: "/impression-comestible", priority: 0.9 },
    { path: "/personnalisation", priority: 0.8 },
    { path: "/galerie", priority: 0.6 },
    { path: "/a-propos", priority: 0.5 },
    { path: "/contact", priority: 0.6 },
  ];
  const products = await getAllProducts();
  return [
    ...pages.map((p) => ({ url: url(p.path), changeFrequency: "weekly" as const, priority: p.priority })),
    ...products.map((p) => ({ url: url(productPath(p)), changeFrequency: "weekly" as const, priority: 0.7 })),
  ];
}
