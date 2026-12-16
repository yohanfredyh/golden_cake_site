/**
 * Design tokens officiels GOLDEN CAKE — source de vérité côté TypeScript.
 *
 * Ces valeurs sont dupliquées dans `src/app/globals.css` (bloc `@theme`) pour
 * Tailwind. Le test `tokens.test.ts` garantit que les deux restent identiques.
 * Ne pas modifier ces couleurs sans validation de la charte graphique.
 */

export const brandColors = {
  // Couleurs principales
  primaryPink: "#E8BFC8",
  vanillaCream: "#FFF5E9",
  champagneGold: "#D5B47A",
  chocolateBrown: "#49332F",
  ivoryWhite: "#FFFEFA",
  // Couleurs secondaires
  champagneRose: "#F3DDE0",
  sandBeige: "#E8D9C5",
  deepGold: "#B58A4A",
  nudePink: "#D9A6AE",
  warmGray: "#8C817B",
} as const;

/** Correspondance token TS → variable CSS Tailwind (`--color-*`). */
export const cssColorVariables: Record<keyof typeof brandColors, string> = {
  primaryPink: "--color-pink",
  vanillaCream: "--color-cream",
  champagneGold: "--color-gold",
  chocolateBrown: "--color-chocolate",
  ivoryWhite: "--color-ivory",
  champagneRose: "--color-rose",
  sandBeige: "--color-sand",
  deepGold: "--color-deep-gold",
  nudePink: "--color-nude",
  warmGray: "--color-warm-gray",
};

/** Palette imposée pour la boutique virtuelle 3D. */
export const shop3DColors = {
  walls: brandColors.vanillaCream,
  floor: brandColors.sandBeige,
  counters: brandColors.ivoryWhite,
  displays: brandColors.champagneGold,
  decorations: brandColors.primaryPink,
  signage: brandColors.chocolateBrown,
  metal: brandColors.deepGold,
} as const;

export type BrandColor = keyof typeof brandColors;
