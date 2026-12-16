import { describe, expect, it } from "vitest";
import { clientIpFromHeaders, hashClientKey } from "./client-key";

const h = (values: Record<string, string>) => ({ get: (n: string) => values[n] ?? null });

describe("clientIpFromHeaders", () => {
  it("prend la première adresse de x-forwarded-for", () => {
    expect(clientIpFromHeaders(h({ "x-forwarded-for": "41.82.1.2, 10.0.0.1" }))).toBe("41.82.1.2");
  });
  it("se replie sur x-real-ip puis sur une valeur par défaut", () => {
    expect(clientIpFromHeaders(h({ "x-real-ip": "41.82.1.3" }))).toBe("41.82.1.3");
    expect(clientIpFromHeaders(h({}))).toBe("inconnue");
  });
});

describe("hashClientKey", () => {
  it("produit une empreinte stable de 64 caractères, dépendante du sel", () => {
    const a = hashClientKey("41.82.1.2", "sel");
    expect(a).toMatch(/^[0-9a-f]{64}$/);
    expect(hashClientKey("41.82.1.2", "sel")).toBe(a);
    expect(hashClientKey("41.82.1.2", "autre")).not.toBe(a);
    expect(a).not.toContain("41.82");
  });
});
