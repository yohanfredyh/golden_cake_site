import { describe, expect, it } from "vitest";
import { resolveCartLines } from "@/features/cart/cart-logic";
import { provisionalProducts } from "@/features/catalog/provisional-products";
import {
  buildCheckoutMessage,
  buildCheckoutSchema,
  type CheckoutValues,
  formatFrShortDate,
  maskFrDate,
  parseFrDate, createOrderReference, formatDateFr, localISODate } from "./checkout";

const schema = buildCheckoutSchema("2026-12-16");
const valid: CheckoutValues = {
  name: "Awa Diop",
  phone: "+221 77 000 00 00",
  email: "",
  delivery: "retrait",
  address: "",
  city: "",
  date: "20/12/26",
  payment: "wave",
  notes: "",
  consent: true,
};

describe("validation de la commande", () => {
  it("accepte une commande complète en retrait", () => {
    expect(schema.safeParse(valid).success).toBe(true);
  });

  it("exige l'adresse et le quartier pour une livraison", () => {
    const res = schema.safeParse({ ...valid, delivery: "livraison" });
    expect(res.success).toBe(false);
    const paths = res.error?.issues.map((i) => i.path[0]);
    expect(paths).toEqual(expect.arrayContaining(["address", "city"]));
    expect(schema.safeParse({ ...valid, delivery: "livraison", address: "Rue 10, villa 4", city: "Mermoz" }).success).toBe(true);
  });

  it("refuse une date passée, un téléphone invalide, un e-mail invalide et l'absence d'accord", () => {
    expect(schema.safeParse({ ...valid, date: "15/12/26" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, phone: "12" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, email: "pas-un-email" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, consent: false }).success).toBe(false);
  });

  it("refuse les balises et un moyen de paiement inventé", () => {
    expect(schema.safeParse({ ...valid, name: "<b>Awa</b>" }).success).toBe(false);
    expect(schema.safeParse({ ...valid, payment: "carte-volee" }).success).toBe(false);
  });
});

describe("référence et dates", () => {
  it("génère une référence lisible et datée", () => {
    const ref = createOrderReference(new Date(2026, 11, 16), () => 0);
    expect(ref).toBe("GC-261216-AAAA");
    expect(createOrderReference(new Date())).toMatch(/^GC-\d{6}-[A-Z2-9]{4}$/);
  });

  it("formate les dates en français", () => {
    expect(formatDateFr("2026-12-19")).toBe("samedi 19 décembre 2026");
    expect(formatDateFr("2027-01-01")).toBe("vendredi 1er janvier 2027");
    expect(localISODate(new Date(2026, 0, 5))).toBe("2026-01-05");
  });
});

describe("message de commande", () => {
  const lines = resolveCartLines(
    [
      { id: "1", slug: "topper-prenom-et-age", selections: { prenom: "Fatou", age: "40" }, quantity: 2, addedAt: 1 },
      { id: "2", slug: "impression-photo-a4", selections: {}, quantity: 1, addedAt: 2, imageId: "img" },
    ],
    provisionalProducts,
  );

  it("contient la référence, les articles, le total et les coordonnées", () => {
    const msg = buildCheckoutMessage({
      reference: "GC-261216-AB23",
      values: { ...valid, delivery: "livraison", address: "Rue 10, villa 4", city: "Mermoz", notes: "Sonner deux fois" },
      lines,
      provisionalPrice: true,
      imageCount: 1,
    });
    expect(msg).toContain("voici ma commande n° GC-261216-AB23");
    expect(msg).toContain("1. Topper prénom & âge");
    expect(msg).toContain("2. Impression photo A4");
    expect(msg).toContain("Total estimé (2 créations)");
    expect(msg).toContain("(prix à confirmer)");
    expect(msg).toContain("Nom : Awa Diop");
    expect(msg).toContain("Adresse : Rue 10, villa 4, Mermoz");
    expect(msg).toContain("Frais de livraison : à confirmer");
    expect(msg).toContain("Date souhaitée : 20/12/26 (dimanche 20 décembre 2026)");
    expect(msg).toContain("Paiement souhaité : Wave (modalités à confirmer avec vous)");
    expect(msg).toContain("Remarques : Sonner deux fois");
    expect(msg).toContain("Je vous envoie l'image juste après ce message.");
  });

  it("n'affiche pas d'adresse pour un retrait", () => {
    const msg = buildCheckoutMessage({ reference: "GC-1", values: valid, lines, provisionalPrice: false, imageCount: 1 });
    expect(msg).toContain("Réception : Retrait chez Golden Cake");
    expect(msg).not.toContain("Adresse :");
    expect(msg).not.toContain("prix à confirmer");
  });
});

describe("date au format français jj/mm/aa", () => {
  it("insère les barres obliques pendant la saisie", () => {
    expect(maskFrDate("2")).toBe("2");
    expect(maskFrDate("2012")).toBe("20/12");
    expect(maskFrDate("201226")).toBe("20/12/26");
    expect(maskFrDate("20/12/2026")).toBe("20/12/2026");
    expect(maskFrDate("20a12b26zz99")).toBe("20/12/2699");
  });

  it("lit jj/mm/aa et jj/mm/aaaa, refuse les dates impossibles", () => {
    expect(parseFrDate("20/12/26")).toBe("2026-12-20");
    expect(parseFrDate("1/2/2027")).toBe("2027-02-01");
    expect(parseFrDate("31/02/27")).toBeNull();
    expect(parseFrDate("12/31/26")).toBeNull(); // format américain refusé
    expect(parseFrDate("2026-12-20")).toBeNull();
    expect(formatFrShortDate("2026-12-20")).toBe("20/12/26");
  });

  it("affiche un message clair pour une date mal saisie", () => {
    const res = schema.safeParse({ ...valid, date: "20/13/26" });
    expect(res.error?.issues[0].message).toMatch(/jj\/mm\/aa/);
  });
});
