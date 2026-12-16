import { describe, expect, it } from "vitest";
import { buildProductOrderMessage } from "@/features/orders/whatsapp-messages";
import { applyCatalogFilters, filtersToQuery, parseCatalogFilters } from "./filters";
import { computeUnitPrice, describeSelections, getDefaultSelections, hasProvisionalPricing } from "./pricing";
import { provisionalProducts } from "./provisional-products";
import { buildSelectionSchema } from "./selection-schema";

const topper = provisionalProducts.find((p) => p.slug === "topper-prenom-et-age")!;
const print = provisionalProducts.find((p) => p.slug === "impression-photo-a4")!;

describe("pricing", () => {
  it("prix par défaut = base + supplément de la dimension par défaut (moyen)", () => {
    expect(computeUnitPrice(topper, getDefaultSelections(topper))).toBe(8000 + 1500);
  });

  it("ajoute les suppléments carton pailleté + grand format", () => {
    const sel = { ...getDefaultSelections(topper), materiau: "carton-paillete", dimension: "grand" };
    expect(computeUnitPrice(topper, sel)).toBe(8000 + 1000 + 3000);
  });

  it("très grand format + motif personnalisé", () => {
    const sel = { ...getDefaultSelections(topper), dimension: "tres-grand", motif: "autre", precisions: "Licorne" };
    expect(computeUnitPrice(topper, sel)).toBe(8000 + 5000 + 1000);
    expect(describeSelections(topper, sel)).toContainEqual(["Précisions couleur / motif", "Licorne"]);
  });

  it("tous les toppers proposent 4 dimensions, couleur « autre » et motif « autre »", () => {
    for (const p of provisionalProducts.filter((x) => x.category === "cake-topper")) {
      const values = (id: string) => {
        const o = p.options.find((x) => x.id === id);
        return o?.kind === "choice" ? o.choices.map((c) => c.value) : [];
      };
      expect(values("dimension")).toEqual(["petit", "moyen", "grand", "tres-grand"]);
      expect(values("couleur")).toContain("autre");
      expect(values("motif")).toContain("autre");
    }
  });

  it("ignore une valeur de choix inconnue", () => {
    const sel = { ...getDefaultSelections(topper), dimension: "geant" };
    expect(computeUnitPrice(topper, sel)).toBe(8000);
  });

  it("l'impression comestible est au format A4 uniquement", () => {
    const format = print.options.find((o) => o.id === "format");
    expect(format?.kind === "choice" && format.choices.map((c) => c.value)).toEqual(["a4"]);
  });

  it("signale les prix provisoires", () => {
    expect(hasProvisionalPricing(topper)).toBe(true);
  });

  it("décrit les options renseignées avec leurs libellés", () => {
    const sel = { ...getDefaultSelections(topper), prenom: "Aïcha", age: "30" };
    expect(describeSelections(topper, sel)).toEqual([
      ["Prénom(s)", "Aïcha"],
      ["Âge", "30"],
      ["Matériau", "Carton"],
      ["Dimension", "Moyen · 15 cm"],
      ["Couleur", "Doré"],
      ["Motif", "Uni (texte seul)"],
    ]);
  });
});

describe("selection schema", () => {
  const schema = buildSelectionSchema(topper.options);

  it("exige le prénom", () => {
    const r = schema.safeParse(getDefaultSelections(topper));
    expect(r.success).toBe(false);
  });

  it("accepte une sélection valide", () => {
    const r = schema.safeParse({ ...getDefaultSelections(topper), prenom: "Aïcha", age: "30" });
    expect(r.success).toBe(true);
  });

  it("refuse un âge hors limites, du HTML ou un choix inexistant", () => {
    const base = { ...getDefaultSelections(topper), prenom: "Aïcha" };
    expect(schema.safeParse({ ...base, age: "200" }).success).toBe(false);
    expect(schema.safeParse({ ...base, prenom: "<script>" }).success).toBe(false);
    expect(schema.safeParse({ ...base, couleur: "fluo" }).success).toBe(false);
  });
});

describe("filtres du catalogue", () => {
  it("ignore les valeurs inconnues ou piégées de l'URL", () => {
    expect(parseCatalogFilters({ occasion: "constructor", tri: "toString" })).toEqual({
      occasion: null,
      sort: "selection",
    });
  });

  it("filtre par occasion et trie par prix", () => {
    const f = parseCatalogFilters({ occasion: "mariage", tri: "prix-croissant" });
    const res = applyCatalogFilters(provisionalProducts, f);
    expect(res.length).toBeGreaterThan(0);
    expect(res.every((p) => p.occasions.includes("mariage"))).toBe(true);
    expect(res.map((p) => p.basePrice)).toEqual([...res.map((p) => p.basePrice)].sort((a, b) => a - b));
  });

  it("omet les valeurs par défaut dans l'URL", () => {
    expect(filtersToQuery({ occasion: null, sort: "selection" })).toBe("");
    expect(filtersToQuery({ occasion: "bapteme", sort: "prix-decroissant" })).toBe(
      "?occasion=bapteme&tri=prix-decroissant",
    );
  });
});

describe("message WhatsApp produit", () => {
  it("contient le produit, les options, la quantité et le total", () => {
    const sel = { ...getDefaultSelections(topper), prenom: "Aïcha", age: "30" };
    const msg = buildProductOrderMessage({
      product: topper,
      selections: sel,
      quantity: 2,
      unitPrice: computeUnitPrice(topper, sel),
      provisionalPrice: true,
    });
    expect(msg).toContain("Topper prénom & âge");
    expect(msg).toContain("Prénom(s) : Aïcha");
    expect(msg).toContain("Quantité : 2");
    expect(msg).toContain("Total estimé : 19 000 FCFA (prix à confirmer)");
  });
});
