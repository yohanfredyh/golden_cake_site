import { describe, expect, it } from "vitest";
import { computeUnitPrice, getDefaultSelections } from "@/features/catalog/pricing";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import { buildSelectionSchema } from "@/features/catalog/selection-schema";
import { printLayout, topperPreviewLines, withConfiguratorOptions } from "./configurator-options";

const bySlug = (slug: string) => withConfiguratorOptions(provisionalProducts.find((p) => p.slug === slug)!);

describe("options du configurateur", () => {
  it("ajoute le style d'écriture aux toppers, l'orientation et le cadrage aux impressions", () => {
    expect(bySlug("topper-prenom-et-age").options.map((o) => o.id)).toContain("police");
    const print = bySlug("impression-photo-a4").options.map((o) => o.id);
    expect(print).toEqual(expect.arrayContaining(["orientation", "cadrage", "format"]));
  });

  it("n'ajoute aucun supplément de prix", () => {
    const base = provisionalProducts.find((p) => p.slug === "topper-prenom-et-age")!;
    const enriched = withConfiguratorOptions(base);
    expect(computeUnitPrice(enriched, getDefaultSelections(enriched))).toBe(computeUnitPrice(base, getDefaultSelections(base)));
  });

  it("valide les nouvelles options et refuse une valeur inventée", () => {
    const product = bySlug("impression-photo-a4");
    const schema = buildSelectionSchema(product.options);
    const defaults = getDefaultSelections(product);
    expect(schema.safeParse(defaults).success).toBe(true);
    expect(schema.safeParse({ ...defaults, orientation: "diagonale" }).success).toBe(false);
  });

  it("lit l'orientation et le cadrage avec des valeurs sûres par défaut", () => {
    expect(printLayout({ orientation: "paysage", cadrage: "adapter" })).toEqual({ orientation: "paysage", fit: "adapter" });
    expect(printLayout({})).toEqual({ orientation: "portrait", fit: "remplir" });
  });
});

describe("texte de l'aperçu topper", () => {
  it("affiche un exemple signalé tant que rien n'est saisi", () => {
    const res = topperPreviewLines(bySlug("topper-prenom-et-age"), { prenom: "", age: "" });
    expect(res.isExample).toBe(true);
    expect(res.lines[0].text).toBe("Aïcha");
  });

  it("affiche le prénom et l'âge saisis", () => {
    const res = topperPreviewLines(bySlug("topper-prenom-et-age"), { prenom: "Fatou", age: "40" });
    expect(res).toEqual({ lines: [{ text: "Fatou", size: "lg" }, { text: "40", size: "lg" }], isExample: false });
  });

  it("garde le texte imposé du modèle « Joyeux anniversaire »", () => {
    const empty = topperPreviewLines(bySlug("topper-joyeux-anniversaire"), { texte: "" });
    expect(empty).toEqual({ lines: [{ text: "Joyeux anniversaire", size: "md" }], isExample: false });
    const named = topperPreviewLines(bySlug("topper-joyeux-anniversaire"), { texte: "Moussa" });
    expect(named.lines.map((l) => l.text)).toEqual(["Joyeux anniversaire", "Moussa"]);
  });

  it("ajoute la date en petit pour un monogramme", () => {
    const res = topperPreviewLines(bySlug("topper-monogramme-mariage"), { initiales: "A & M", date: "14.02.2027" });
    expect(res.lines).toEqual([
      { text: "A & M", size: "lg" },
      { text: "14.02.2027", size: "sm" },
    ]);
  });
});
