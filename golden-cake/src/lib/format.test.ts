import { describe, expect, it } from "vitest";
import { formatNumberFr, formatXOF } from "./format";

const NBSP = " ";

describe("formatNumberFr", () => {
  it("regroupe les milliers avec une espace insécable", () => {
    expect(formatNumberFr(1500000)).toBe(`1${NBSP}500${NBSP}000`);
  });

  it("laisse les petits nombres intacts", () => {
    expect(formatNumberFr(950)).toBe("950");
  });

  it("arrondit les décimales (le XOF n'a pas de centimes)", () => {
    expect(formatNumberFr(2499.6)).toBe(`2${NBSP}500`);
  });

  it("gère les valeurs négatives et invalides", () => {
    expect(formatNumberFr(-12000)).toBe(`-12${NBSP}000`);
    expect(formatNumberFr(Number.NaN)).toBe("0");
  });
});

describe("formatXOF", () => {
  it("ajoute la devise FCFA", () => {
    expect(formatXOF(15000)).toBe(`15${NBSP}000${NBSP}FCFA`);
  });
});
