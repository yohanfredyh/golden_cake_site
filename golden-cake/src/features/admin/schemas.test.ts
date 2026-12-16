import { describe, expect, it } from "vitest";
import { paymentStatusLabel } from "./format";
import { orderUpdateSchema, readSettingsForm, slugify } from "./schemas";

describe("orderUpdateSchema", () => {
  it("accepte un suivi de paiement valide et nettoie les champs vides", () => {
    const parsed = orderUpdateSchema.parse({ status: "confirmee", payment_status: "recu", payment_reference: "  ", admin_note: "" });
    expect(parsed).toEqual({ status: "confirmee", payment_status: "recu", payment_reference: null, admin_note: null });
  });
  it("refuse un statut de paiement inconnu", () => {
    expect(orderUpdateSchema.safeParse({ status: "confirmee", payment_status: "simule", payment_reference: "", admin_note: "" }).success).toBe(false);
  });
  it("refuse le balisage dans la référence", () => {
    expect(orderUpdateSchema.safeParse({ status: "nouvelle", payment_status: "a-recevoir", payment_reference: "<script>", admin_note: "" }).success).toBe(false);
  });
  it("donne les libellés de paiement", () => {
    expect(paymentStatusLabel("acompte")).toBe("Acompte reçu");
    expect(paymentStatusLabel("inconnu")).toBe("inconnu");
  });
});

describe("autres validations admin", () => {
  it("génère un identifiant d'URL propre", () => {
    expect(slugify("Topper à l'âge — Spécial !")).toBe("topper-a-l-age-special");
  });
  it("exige des liens https pour les réseaux sociaux", () => {
    const fd = new FormData();
    fd.set("instagram_url", "http://instagram.com/x");
    const result = readSettingsForm(fd);
    expect(result.success).toBe(false);
    fd.set("instagram_url", "https://instagram.com/x");
    expect(readSettingsForm(fd).success).toBe(true);
  });
});
