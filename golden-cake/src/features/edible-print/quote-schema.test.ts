import { describe, expect, it } from "vitest";
import { buildQuoteMessage, quoteSchema } from "./quote-schema";

const valid = {
  name: "Fatou Diop",
  phone: "+221 77 000 00 00",
  subject: "photo",
  sheets: "2",
  eventDate: "2027-02-14",
  message: "Photo de famille",
};

describe("quoteSchema", () => {
  it("accepte une demande valide et convertit le nombre de feuilles", () => {
    const r = quoteSchema.safeParse(valid);
    expect(r.success).toBe(true);
    expect(r.success && r.data.sheets).toBe(2);
  });

  it("refuse un téléphone invalide", () => {
    expect(quoteSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, phone: "123" }).success).toBe(false);
  });

  it("refuse un type inconnu, 0 feuille ou du HTML", () => {
    expect(quoteSchema.safeParse({ ...valid, subject: "video" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, sheets: "0" }).success).toBe(false);
    expect(quoteSchema.safeParse({ ...valid, message: "<b>hi</b>" }).success).toBe(false);
  });

  it("construit un message lisible avec le format A4", () => {
    const r = quoteSchema.parse(valid);
    const msg = buildQuoteMessage(r);
    expect(msg).toContain("Format : A4 (21 × 29,7 cm)");
    expect(msg).toContain("Nombre de feuilles : 2");
    expect(msg).toContain("Date de l'événement : 14/02/2027");
  });
});
