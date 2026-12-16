import { describe, expect, it } from "vitest";
import { contextualWhatsAppMessage } from "./contextual-whatsapp";
import { DEFAULT_WHATSAPP_MESSAGE } from "./whatsapp";

const site = "https://golden-cake.example";

describe("message WhatsApp selon la page", () => {
  it("joint le lien d'une fiche produit", () => {
    expect(contextualWhatsAppMessage("/cake-toppers/topper-bapteme", site)).toBe(
      "Bonjour Golden Cake, j'ai une question sur ce cake topper :\nhttps://golden-cake.example/cake-toppers/topper-bapteme",
    );
    expect(contextualWhatsAppMessage("/impression-comestible/impression-photo-a4/", site)).toContain("cette impression comestible");
  });

  it("adapte le message aux rubriques", () => {
    expect(contextualWhatsAppMessage("/boutique-3d", site)).toContain("boutique 3D");
    expect(contextualWhatsAppMessage("/panier", site)).toContain("ma commande en cours");
    expect(contextualWhatsAppMessage("/personnalisation", site)).toContain("personnaliser");
  });

  it("utilise le message général ailleurs", () => {
    expect(contextualWhatsAppMessage("/", site)).toBe(DEFAULT_WHATSAPP_MESSAGE);
    expect(contextualWhatsAppMessage("/contact", site)).toBe(DEFAULT_WHATSAPP_MESSAGE);
  });
});
