import { describe, expect, it } from "vitest";
import { buildContactMessage, contactSchema, type ContactValues } from "./contact";

const valid: ContactValues = { name: "Awa Diop", phone: "", subject: "question", reference: "", message: "Faites-vous des toppers en bois ?" };

describe("formulaire de contact", () => {
  it("valide un message complet, téléphone facultatif", () => {
    expect(contactSchema.safeParse(valid).success).toBe(true);
    expect(contactSchema.safeParse({ ...valid, phone: "+221 77 000 00 00" }).success).toBe(true);
  });

  it("refuse un message trop court, un téléphone invalide ou des balises", () => {
    expect(contactSchema.safeParse({ ...valid, message: "Salut" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, phone: "abc" }).success).toBe(false);
    expect(contactSchema.safeParse({ ...valid, message: "<script>alert(1)</script> bonjour" }).success).toBe(false);
  });

  it("construit le message WhatsApp", () => {
    const msg = buildContactMessage({ ...valid, subject: "commande", reference: "GC-261216-AB23", phone: "+221 77 000 00 00" });
    expect(msg).toContain("je m'appelle Awa Diop");
    expect(msg).toContain("Sujet : Suivi d'une commande");
    expect(msg).toContain("Commande n° GC-261216-AB23");
    expect(msg).toContain("Vous pouvez aussi me joindre au +221 77 000 00 00.");
  });

  it("n'inclut la référence que pour un suivi de commande", () => {
    expect(buildContactMessage({ ...valid, reference: "GC-1" })).not.toContain("GC-1");
  });
});
