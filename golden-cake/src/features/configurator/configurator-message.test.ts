import { describe, expect, it } from "vitest";
import { computeUnitPrice, getDefaultSelections } from "@/features/catalog/pricing";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import { formatXOF } from "@/lib/format";
import { buildConfiguratorMessage, configuratorPath, MAX_CONFIGURED_ITEMS, parseConfiguratorSlugs } from "./configurator-message";
import { withConfiguratorOptions } from "./configurator-options";
import { assessPrintQuality } from "./image-validation";

const find = (slug: string) => withConfiguratorOptions(provisionalProducts.find((p) => p.slug === slug)!);
const slugs = provisionalProducts.map((p) => p.slug);

function item(slug: string, overrides: Record<string, string> = {}, quantity = 1) {
  const product = find(slug);
  const selections = { ...getDefaultSelections(product), ...overrides };
  return { product, selections, quantity, unitPrice: computeUnitPrice(product, selections) };
}

describe("message WhatsApp du configurateur", () => {
  it("une création : options, style d'écriture et lien", () => {
    const msg = buildConfiguratorMessage({
      items: [item("topper-prenom-et-age", { prenom: "Fatou", age: "40", police: "moderne", motif: "coeurs" }, 2)],
      provisionalPrice: true,
      siteUrl: "https://golden-cake.example",
    });
    expect(msg).toContain("voici la création que j'ai personnalisée");
    expect(msg).toContain("1. Topper prénom & âge");
    expect(msg).toContain("Style d'écriture : Moderne");
    expect(msg).toContain("Motif : Cœurs");
    expect(msg).toContain("Quantité : 2");
    expect(msg).toContain(`Sous-total : ${formatXOF(20000)}`);
    expect(msg).toContain(`Total estimé (1 création) : ${formatXOF(20000)} (prix à confirmer)`);
    expect(msg).toContain("https://golden-cake.example/personnalisation?produit=topper-prenom-et-age");
  });

  it("plusieurs créations : numérotées, total cumulé, lien vers toutes", () => {
    const a = item("topper-prenom-et-age", { prenom: "Fatou", age: "40" });
    const b = item("topper-monogramme-mariage", { initiales: "A & M" }, 2);
    const msg = buildConfiguratorMessage({ items: [a, b], provisionalPrice: true, siteUrl: "http://localhost:3000" });
    expect(msg).toContain("voici les créations que j'ai personnalisées");
    expect(msg).toContain("1. Topper prénom & âge");
    expect(msg).toContain("2. Topper monogramme mariage");
    const total = a.unitPrice + b.unitPrice * 2;
    expect(msg).toContain(`Total estimé (2 créations) : ${formatXOF(total)}`);
    expect(msg).toContain("produits=topper-prenom-et-age,topper-monogramme-mariage");
  });

  it("annonce l'envoi des images avec leur qualité estimée", () => {
    const quality = assessPrintQuality({ width: 2480, height: 3508 }, "portrait", "remplir");
    const msg = buildConfiguratorMessage({
      items: [
        { ...item("impression-photo-a4"), image: { width: 2480, height: 3508, quality } },
        { ...item("impression-logo-entreprise"), image: { width: 2480, height: 3508, quality } },
      ],
      provisionalPrice: true,
      siteUrl: "http://localhost:3000",
    });
    expect(msg).toContain("Image : 2480 × 3508 px");
    expect(msg).toContain("Qualité d'impression estimée : excellente");
    expect(msg).toContain("Je vous envoie les 2 images juste après ce message.");
  });
});

describe("créations demandées dans l'URL", () => {
  it("accepte produit et produits, ignore les doublons et les slugs inconnus", () => {
    expect(parseConfiguratorSlugs({ produit: "topper-bapteme" }, slugs)).toEqual(["topper-bapteme"]);
    expect(
      parseConfiguratorSlugs({ produits: "topper-bapteme,inconnu,topper-bapteme,impression-photo-a4" }, slugs),
    ).toEqual(["topper-bapteme", "impression-photo-a4"]);
    expect(parseConfiguratorSlugs({}, slugs)).toEqual([]);
  });

  it("limite le nombre de créations", () => {
    const many = Array.from({ length: 30 }, () => slugs).flat().join(",");
    expect(parseConfiguratorSlugs({ produits: many }, slugs).length).toBeLessThanOrEqual(MAX_CONFIGURED_ITEMS);
  });

  it("construit les liens", () => {
    expect(configuratorPath("a b")).toBe("/personnalisation?produit=a%20b");
    expect(configuratorPath(["a", "b"])).toBe("/personnalisation?produits=a,b");
  });
});
