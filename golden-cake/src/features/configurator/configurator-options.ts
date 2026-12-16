import type { ChoiceOption, OptionSelections, Product, ProductOption } from "@/types/catalog";
import type { FitMode, Orientation } from "./image-validation";

/**
 * Options propres au configurateur (sans supplément de prix), ajoutées
 * à celles du produit pour piloter l'aperçu et compléter la commande.
 */

export const topperFontOption: ChoiceOption = {
  id: "police",
  label: "Style d'écriture",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "calligraphie",
  choices: [
    { value: "calligraphie", label: "Calligraphie", priceDelta: 0 },
    { value: "elegante", label: "Élégante", priceDelta: 0 },
    { value: "classique", label: "Classique", priceDelta: 0 },
    { value: "moderne", label: "Moderne", priceDelta: 0 },
  ],
};

export const printOrientationOption: ChoiceOption = {
  id: "orientation",
  label: "Orientation de la feuille",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "portrait",
  choices: [
    { value: "portrait", label: "Portrait", priceDelta: 0 },
    { value: "paysage", label: "Paysage", priceDelta: 0 },
  ],
};

export const printFitOption: ChoiceOption = {
  id: "cadrage",
  label: "Cadrage de l'image",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "remplir",
  hint: "« Remplir » couvre toute la feuille (les bords de l'image peuvent être recadrés).",
  choices: [
    { value: "remplir", label: "Remplir la feuille", priceDelta: 0 },
    { value: "adapter", label: "Image entière", priceDelta: 0 },
  ],
};

/** Polices de l'aperçu (variables CSS chargées par next/font). */
export const previewFonts: Record<string, { family: string; style?: "italic"; weight: number; widthFactor: number }> = {
  calligraphie: { family: "var(--font-script), cursive", weight: 400, widthFactor: 0.46 },
  elegante: { family: "var(--font-playfair), serif", style: "italic", weight: 500, widthFactor: 0.5 },
  classique: { family: "var(--font-playfair), serif", weight: 600, widthFactor: 0.58 },
  moderne: { family: "var(--font-poppins), sans-serif", weight: 600, widthFactor: 0.62 },
};

/** Produit « enrichi » des options du configurateur, pour le formulaire, le prix et le message. */
export function withConfiguratorOptions(product: Product): Product {
  const extra: ProductOption[] =
    product.category === "cake-topper" ? [topperFontOption] : [printOrientationOption, printFitOption];
  const ids = new Set(product.options.map((o) => o.id));
  const added = extra.filter((o) => !ids.has(o.id));
  // Topper : le style d'écriture suit les champs de texte. Impression : options en fin de liste.
  const firstChoice = product.options.findIndex((o) => o.kind === "choice");
  const at = product.category === "cake-topper" && firstChoice !== -1 ? firstChoice : product.options.length;
  const options = [...product.options.slice(0, at), ...added, ...product.options.slice(at)];
  return { ...product, options };
}

export function printLayout(selections: OptionSelections): { orientation: Orientation; fit: FitMode } {
  return {
    orientation: selections.orientation === "paysage" ? "paysage" : "portrait",
    fit: selections.cadrage === "adapter" ? "adapter" : "remplir",
  };
}

/* ─── Texte de l'aperçu topper ─────────────────────────────────── */

export type PreviewLine = { text: string; size: "lg" | "md" | "sm" };

/** Texte imposé par certains modèles (en plus de la personnalisation). */
const fixedTopperText: Record<string, string> = {
  "topper-joyeux-anniversaire": "Joyeux anniversaire",
  "topper-bapteme": "Baptême",
};

const MAIN_TEXT_IDS = ["prenom", "prenoms", "initiales", "texte"];

function exampleFrom(option: ProductOption | undefined): string {
  if (!option || option.kind === "choice") return "";
  return (option.placeholder ?? "").replace(/^Ex\.\s*/, "");
}

/**
 * Lignes affichées sur le topper. Si le client n'a encore rien saisi, on montre
 * l'exemple du champ (`isExample`), clairement signalé dans l'interface.
 */
export function topperPreviewLines(
  product: Product,
  selections: OptionSelections,
): { lines: PreviewLine[]; isExample: boolean } {
  const lines: PreviewLine[] = [];
  let isExample = false;
  const value = (id: string) => selections[id]?.trim() ?? "";
  const option = (id: string) => product.options.find((o) => o.id === id);

  const fixed = fixedTopperText[product.slug];
  if (fixed) lines.push({ text: fixed, size: "md" });

  const mainId = MAIN_TEXT_IDS.find((id) => option(id));
  if (mainId) {
    const typed = value(mainId);
    const mainOption = option(mainId);
    // Texte facultatif sur un modèle qui a déjà un texte imposé : pas d'exemple.
    if (typed) lines.push({ text: typed, size: "lg" });
    else if (!(fixed && mainOption && !mainOption.required)) {
      const example = exampleFrom(mainOption);
      if (example) {
        lines.push({ text: example, size: "lg" });
        isExample = true;
      }
    }
  }

  if (option("age") && value("age")) lines.push({ text: value("age"), size: "lg" });
  if (option("date") && value("date")) lines.push({ text: value("date"), size: "sm" });

  if (lines.length === 0) {
    lines.push({ text: product.name.replace(/^Topper\s*/i, "").replace(/[«»"]/g, "").trim() || "Golden", size: "lg" });
    isExample = true;
  }
  return { lines, isExample };
}

/** Largeur réelle du topper (cm) d'après la dimension choisie. */
export const topperWidthsCm: Record<string, number> = { petit: 12, moyen: 15, grand: 20, "tres-grand": 25 };
