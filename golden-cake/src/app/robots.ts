import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site-config";

/** Pages privées ou propres à chaque visiteur exclues de l'indexation. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/panier", "/commande", "/charte-graphique"] }],
    sitemap: new URL("/sitemap.xml", siteConfig.url).toString(),
  };
}
