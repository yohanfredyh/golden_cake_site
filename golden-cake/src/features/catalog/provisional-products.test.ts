import { describe, expect, it } from "vitest";
import { illustrations } from "@/lib/illustrations";
import { provisionalProducts } from "./provisional-products";

describe("catalogue provisoire", () => {
  it("chaque produit référence une illustration existante", () => {
    for (const p of provisionalProducts) {
      expect(illustrations[p.image], p.id).toBeDefined();
    }
  });

  it("les identifiants et slugs sont uniques", () => {
    const ids = provisionalProducts.map((p) => p.id);
    const slugs = provisionalProducts.map((p) => p.slug);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("aucun prix inventé n'est présenté comme définitif", () => {
    for (const p of provisionalProducts) {
      expect(p.priceIsProvisional, p.id).toBe(true);
      expect(Number.isInteger(p.basePrice) && p.basePrice > 0, p.id).toBe(true);
    }
  });

  it("toutes les images d'illustration sont marquées provisoires avec un crédit", () => {
    for (const [key, img] of Object.entries(illustrations)) {
      expect(img.provisional, key).toBe(true);
      expect(img.credit.url, key).toMatch(/^https:\/\/unsplash\.com\/photos\//);
    }
  });
});
