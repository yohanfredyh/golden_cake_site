import { describe, expect, it } from "vitest";
import { buildFittingWhatsAppUrl, buildWhatsAppUrl, type MessageFormat } from "./whatsapp";

describe("buildWhatsAppUrl", () => {
  it("renvoie null sans numéro configuré", () => {
    expect(buildWhatsAppUrl(null)).toBeNull();
    expect(buildWhatsAppUrl("")).toBeNull();
    expect(buildWhatsAppUrl("123")).toBeNull();
  });

  it("nettoie le numéro (espaces, +, tirets)", () => {
    expect(buildWhatsAppUrl("+221 77-000-00-00")).toBe("https://wa.me/221770000000");
  });

  it("encode correctement le message (accents, retours à la ligne, &)", () => {
    const url = buildWhatsAppUrl("221770000000", "Gâteau & topper\nTotal : 15 000 FCFA");
    expect(url).toBe(
      "https://wa.me/221770000000?text=G%C3%A2teau%20%26%20topper%0ATotal%20%3A%2015%20000%20FCFA",
    );
  });

  it("ignore un message vide", () => {
    expect(buildWhatsAppUrl("221770000000", "   ")).toBe("https://wa.me/221770000000");
  });
});

describe("buildFittingWhatsAppUrl", () => {
  const build = (sizes: Record<MessageFormat, number>) => (format: MessageFormat) => `${format}:${"a".repeat(sizes[format])}`;

  it("garde le message complet quand il tient", () => {
    const url = buildFittingWhatsAppUrl("221763838297", build({ complet: 100, compact: 50, resume: 10 }), 500);
    expect(url).toContain("text=complet");
  });

  it("passe à la forme compacte puis résumée si nécessaire", () => {
    expect(buildFittingWhatsAppUrl("221763838297", build({ complet: 900, compact: 300, resume: 10 }), 500)).toContain("text=compact");
    expect(buildFittingWhatsAppUrl("221763838297", build({ complet: 900, compact: 700, resume: 10 }), 500)).toContain("text=resume");
  });

  it("renvoie null sans numéro", () => {
    expect(buildFittingWhatsAppUrl("", build({ complet: 1, compact: 1, resume: 1 }))).toBeNull();
  });
});
