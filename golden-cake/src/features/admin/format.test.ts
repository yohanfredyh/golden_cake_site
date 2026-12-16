import { describe, expect, it } from "vitest";
import {
  customerWhatsAppNumber,
  customerWhatsAppUrl,
  formatIsoDateFr,
  isOrderStatus,
  orderStatusLabel,
  parsePage,
  readImageInfo,
  readOptionsText,
} from "./format";

describe("customerWhatsAppNumber", () => {
  it("ajoute +221 à un numéro sénégalais local", () => {
    expect(customerWhatsAppNumber("77 123 45 67")).toBe("221771234567");
    expect(customerWhatsAppNumber("33 822 00 00")).toBe("221338220000");
  });
  it("garde les numéros internationaux", () => {
    expect(customerWhatsAppNumber("+221 77 123 45 67")).toBe("221771234567");
    expect(customerWhatsAppNumber("+33 6 12 34 56 78")).toBe("33612345678");
    expect(customerWhatsAppNumber("0033 6 12 34 56 78")).toBe("33612345678");
  });
  it("refuse les numéros invalides", () => {
    expect(customerWhatsAppNumber("123")).toBeNull();
    expect(customerWhatsAppNumber("")).toBeNull();
  });
});

describe("customerWhatsAppUrl", () => {
  it("prépare un message avec le prénom et la référence", () => {
    const url = customerWhatsAppUrl("77 123 45 67", "Awa Ndiaye", "GC-261216-ABCD");
    expect(url).toMatch(/^https:\/\/wa\.me\/221771234567\?text=/);
    expect(decodeURIComponent(url!.split("text=")[1])).toBe(
      "Bonjour Awa, ici Golden Cake au sujet de votre commande GC-261216-ABCD.",
    );
  });
});

describe("statuts et lectures prudentes", () => {
  it("reconnaît les statuts", () => {
    expect(isOrderStatus("prete")).toBe(true);
    expect(isOrderStatus("toString")).toBe(false);
    expect(orderStatusLabel("en-preparation")).toBe("En préparation");
  });
  it("formate les dates ISO", () => {
    expect(formatIsoDateFr("2026-12-20")).toBe("20/12/2026");
    expect(formatIsoDateFr("n'importe quoi")).toBe("n'importe quoi");
  });
  it("lit les options enregistrées", () => {
    expect(readOptionsText([["Matériau", "Carton"], ["x"], 3, ["a", 1]])).toEqual([["Matériau", "Carton"]]);
    expect(readOptionsText(null)).toEqual([]);
  });
  it("lit les informations d'image", () => {
    expect(readImageInfo({ width: 10, height: 20, type: "image/png", size: 5 })).toEqual({ width: 10, height: 20, type: "image/png", size: 5 });
    expect(readImageInfo({ width: "10" })).toBeNull();
  });
  it("borne la pagination", () => {
    expect(parsePage("3")).toBe(3);
    expect(parsePage("-1")).toBe(1);
    expect(parsePage(undefined)).toBe(1);
  });
});
