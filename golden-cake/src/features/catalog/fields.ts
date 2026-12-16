import type { ChoiceOption, ProductCategory, ProductOption } from "@/types/catalog";
import {
  ageOption,
  coupleNamesOption,
  customTextOption,
  dateOption,
  ediblePrintFormatOption,
  firstNameOption,
  initialsOption,
  printTextOption,
  topperBaseOptions,
  topperColorOption,
  topperMaterialOption,
  topperPatternOption,
  topperSizeOption,
} from "./options";

/**
 * Champs de personnalisation disponibles pour un produit.
 * En base, un produit stocke la liste de leurs identifiants (`fields`) ; les
 * définitions (libellés, limites, validation) restent dans le code du site pour
 * garantir une validation identique côté client et côté serveur.
 */
export const fieldPresets = {
  prenom: { label: "Prénom(s)", option: firstNameOption, categories: ["cake-topper"] },
  age: { label: "Âge", option: ageOption, categories: ["cake-topper"] },
  initiales: { label: "Initiales", option: initialsOption, categories: ["cake-topper"] },
  "noms-maries": { label: "Prénoms des mariés", option: coupleNamesOption, categories: ["cake-topper"] },
  date: { label: "Date à inscrire", option: dateOption, categories: ["cake-topper"] },
  "texte-optionnel": {
    label: "Prénom ou message (optionnel)",
    option: { ...customTextOption, label: "Prénom ou message (optionnel)" },
    categories: ["cake-topper"],
  },
  "texte-requis": {
    label: "Texte du topper (obligatoire)",
    option: { ...customTextOption, required: true, label: "Texte du topper" },
    categories: ["cake-topper"],
  },
  "format-impression": {
    label: "Format A4",
    option: ediblePrintFormatOption,
    categories: ["impression-comestible"],
  },
  "texte-impression": {
    label: "Texte à ajouter sur l'impression",
    option: printTextOption,
    categories: ["impression-comestible"],
  },
} satisfies Record<string, { label: string; option: ProductOption; categories: ProductCategory[] }>;

export type FieldPresetId = keyof typeof fieldPresets;

export const fieldPresetIds = Object.keys(fieldPresets) as FieldPresetId[];

export function isFieldPresetId(value: string): value is FieldPresetId {
  return Object.hasOwn(fieldPresets, value);
}

/** Champs proposés par défaut à la création d'un produit. */
export const defaultFields: Record<ProductCategory, FieldPresetId[]> = {
  "cake-topper": ["prenom"],
  "impression-comestible": ["format-impression", "texte-impression"],
};

/** Options à choix dont les suppléments sont modifiables depuis l'administration. */
export const priceableOptions: ChoiceOption[] = [
  topperMaterialOption,
  topperSizeOption,
  topperColorOption,
  topperPatternOption,
  ediblePrintFormatOption,
];

/** Suppléments enregistrés en base : { "materiau": { "carton-paillete": 1500 } }. */
export type OptionPriceOverrides = Record<string, Record<string, number>>;

function applyOverrides(option: ProductOption, overrides: OptionPriceOverrides): ProductOption {
  const custom = overrides[option.id];
  if (option.kind !== "choice" || !custom) return option;
  return {
    ...option,
    choices: option.choices.map((c) => (c.value in custom ? { ...c, priceDelta: custom[c.value] } : c)),
  };
}

/**
 * Options complètes d'un produit : champs choisis (sans doublon, dans l'ordre),
 * puis, pour les toppers, les options communes (matériau, dimension, couleur…).
 */
export function buildProductOptions(
  category: ProductCategory,
  fields: readonly string[],
  overrides: OptionPriceOverrides = {},
): ProductOption[] {
  const seen = new Set<string>();
  const options: ProductOption[] = [];
  for (const id of fields) {
    if (!isFieldPresetId(id)) continue;
    const preset = fieldPresets[id];
    if (!(preset.categories as readonly ProductCategory[]).includes(category)) continue;
    if (seen.has(preset.option.id)) continue;
    seen.add(preset.option.id);
    options.push(preset.option);
  }
  if (category === "cake-topper") options.push(...topperBaseOptions);
  return options.map((o) => applyOverrides(o, overrides));
}
