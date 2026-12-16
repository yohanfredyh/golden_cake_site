import { describe, expect, it } from "vitest";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import type { Product } from "@/types/catalog";
import { assignProductsToSlots, focusPoseForSlot, printSlots, topperLookFor, topperSlots } from "./layout";
import { BUILDING, zoneFromView, zones } from "./zones";

describe("répartition des produits dans la boutique 3D", () => {
  const placements = assignProductsToSlots(provisionalProducts);

  it("place chaque produit dans l'espace de sa catégorie", () => {
    for (const { product, slot } of placements) {
      expect(slot.zone).toBe(product.category === "cake-topper" ? "cake-toppers" : "impression");
    }
  });

  it("n'utilise jamais deux fois le même emplacement", () => {
    const ids = placements.map((p) => p.slot.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("place les produits mis en avant en premier", () => {
    const toppers = placements.filter((p) => p.slot.zone === "cake-toppers");
    const firstNonFeatured = toppers.findIndex((p) => !p.product.featured);
    const lastFeatured = toppers.map((p) => p.product.featured).lastIndexOf(true);
    if (firstNonFeatured !== -1) expect(lastFeatured).toBeLessThan(firstNonFeatured);
  });

  it("ignore les produits en surnombre sans planter", () => {
    const many: Product[] = Array.from({ length: 20 }, (_, i) => ({
      ...provisionalProducts[0],
      id: `x${i}`,
      slug: `x${i}`,
    }));
    expect(assignProductsToSlots(many)).toHaveLength(topperSlots.length);
  });

  it("tous les présentoirs sont à l'intérieur du bâtiment", () => {
    for (const slot of [...topperSlots, ...printSlots]) {
      const [x, , z] = slot.position;
      expect(Math.abs(x)).toBeLessThan(BUILDING.halfWidth - 0.5);
      expect(z).toBeLessThan(0);
      expect(z).toBeGreaterThan(-BUILDING.depth + 0.5);
    }
  });
});

describe("caméra", () => {
  it("le point de vue d'un présentoir est placé dans l'allée, face à lui", () => {
    const { camera, target } = focusPoseForSlot(topperSlots[0]);
    expect(camera[0]).toBeGreaterThan(target[0]); // présentoir côté gauche → caméra vers +x
    const pose = focusPoseForSlot(printSlots[0]);
    expect(pose.camera[0]).toBeLessThan(pose.target[0]);
  });

  it("chaque point de vue d'espace est reconnu comme appartenant à cet espace", () => {
    for (const zone of Object.values(zones)) {
      expect(zoneFromView(zone.camera, zone.target)).toBe(zone.id);
    }
  });

  it("le trajet extérieur → accueil passe par la porte", () => {
    const from = zones.exterieur.camera;
    const to = zones.accueil.camera;
    const t = from[2] / (from[2] - to[2]); // instant où z = 0 (façade)
    const x = from[0] + (to[0] - from[0]) * t;
    const y = from[1] + (to[1] - from[1]) * t;
    expect(Math.abs(x)).toBeLessThan(BUILDING.doorWidth / 2);
    expect(y).toBeLessThan(BUILDING.doorHeight);
  });
});

describe("toppers exposés", () => {
  it("fournit un texte décoratif pour chaque topper", () => {
    for (const p of provisionalProducts.filter((p) => p.category === "cake-topper")) {
      expect(topperLookFor(p).text.length).toBeGreaterThan(0);
    }
  });
});
