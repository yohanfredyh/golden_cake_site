import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { brandColors, cssColorVariables, shop3DColors } from "./tokens";

const css = readFileSync(resolve(__dirname, "../app/globals.css"), "utf8");

function cssVar(name: string): string | undefined {
  const match = css.match(new RegExp(`${name}:\\s*(#[0-9A-Fa-f]{6})\\s*;`));
  return match?.[1]?.toUpperCase();
}

function luminance(hex: string): number {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** Reproduit `color-mix(in srgb, a p%, b)`. */
function mix(a: string, b: string, p: number): string {
  const ch = (hex: string, i: number) => parseInt(hex.slice(i, i + 2), 16);
  const out = [1, 3, 5].map((i) => Math.round(ch(a, i) * p + ch(b, i) * (1 - p)));
  return `#${out.map((v) => v.toString(16).padStart(2, "0")).join("")}`;
}

describe("design tokens", () => {
  it("globals.css reprend exactement la palette officielle", () => {
    for (const [key, hex] of Object.entries(brandColors)) {
      const variable = cssColorVariables[key as keyof typeof brandColors];
      expect(cssVar(variable), `${variable} (${key})`).toBe(hex.toUpperCase());
    }
  });

  it("la boutique 3D utilise les couleurs imposées", () => {
    expect(shop3DColors).toEqual({
      walls: "#FFF5E9",
      floor: "#E8D9C5",
      counters: "#FFFEFA",
      displays: "#D5B47A",
      decorations: "#E8BFC8",
      signage: "#49332F",
      metal: "#B58A4A",
    });
  });
});

describe("contraste WCAG AA (≥ 4.5:1 pour le texte courant)", () => {
  const { chocolateBrown, vanillaCream, ivoryWhite, champagneGold, sandBeige, primaryPink } =
    brandColors;

  it.each([
    ["chocolat / vanilla", chocolateBrown, vanillaCream],
    ["chocolat / ivory", chocolateBrown, ivoryWhite],
    ["chocolat / gold (boutons)", chocolateBrown, champagneGold],
    ["chocolat / sand", chocolateBrown, sandBeige],
    ["chocolat / pink", chocolateBrown, primaryPink],
    ["ivory / chocolat", ivoryWhite, chocolateBrown],
  ])("%s", (_, fg, bg) => {
    expect(contrast(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });

  it("le texte secondaire (chocolat 80 %) reste lisible sur vanilla et ivory", () => {
    const muted = mix(chocolateBrown, vanillaCream, 0.8);
    expect(contrast(muted, vanillaCream)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(muted, ivoryWhite)).toBeGreaterThanOrEqual(4.5);
  });

  it("le texte ivory sur doré est interdit (contraste insuffisant)", () => {
    expect(contrast(ivoryWhite, champagneGold)).toBeLessThan(4.5);
  });
});
