import type { MessageFormat } from "@/lib/whatsapp";
import { buildOrderMessage } from "@/features/orders/whatsapp-messages";
import type { OptionSelections, Product } from "@/types/catalog";
import type { PrintQuality } from "./image-validation";

/** Nombre maximal de créations configurées en même temps. */
export const MAX_CONFIGURED_ITEMS = 9;

/** Lien vers le configurateur avec une ou plusieurs créations présélectionnées. */
export function configuratorPath(slugs: string | string[]) {
  const list = Array.isArray(slugs) ? slugs : [slugs];
  if (list.length === 1) return `/personnalisation?produit=${encodeURIComponent(list[0])}`;
  return `/personnalisation?produits=${list.map(encodeURIComponent).join(",")}`;
}

/** Lit les créations demandées dans l'URL (`produit` ou `produits`), sans doublon ni slug inconnu. */
export function parseConfiguratorSlugs(
  params: Record<string, string | string[] | undefined>,
  knownSlugs: string[],
): string[] {
  const raw = [params.produits, params.produit]
    .flatMap((v) => (Array.isArray(v) ? v : v ? [v] : []))
    .flatMap((v) => v.split(","))
    .map((v) => v.trim());
  const known = new Set(knownSlugs);
  return [...new Set(raw.filter((slug) => known.has(slug)))].slice(0, MAX_CONFIGURED_ITEMS);
}

export type ConfiguredItem = {
  product: Product;
  selections: OptionSelections;
  quantity: number;
  unitPrice: number;
  image?: { width: number; height: number; quality: PrintQuality } | null;
};

/** Message WhatsApp de toutes les créations composées dans le configurateur. */
export function buildConfiguratorMessage(input: {
  items: ConfiguredItem[];
  provisionalPrice: boolean;
  siteUrl: string;
  format?: MessageFormat;
}): string {
  const { items } = input;
  const imageCount = items.filter((i) => i.image).length;
  return buildOrderMessage({
    items: items.map((item) => ({
      ...item,
      extraLines: item.image
        ? [
            `Image : ${item.image.width} × ${item.image.height} px, préparée sur le site`,
            `Qualité d'impression estimée : ${item.image.quality.level} (${item.image.quality.dpi} ppp)`,
          ]
        : [],
    })),
    provisionalPrice: input.provisionalPrice,
    format: input.format,
    intro:
      items.length > 1
        ? "Bonjour Golden Cake, voici les créations que j'ai personnalisées sur votre site :"
        : "Bonjour Golden Cake, voici la création que j'ai personnalisée sur votre site :",
    note:
      imageCount > 0
        ? `Je vous envoie ${imageCount > 1 ? `les ${imageCount} images` : "l'image"} juste après ce message.`
        : undefined,
    link: new URL(configuratorPath(items.map((i) => i.product.slug)), input.siteUrl).toString(),
  });
}
