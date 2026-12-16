import type { ChoiceOption, OptionSelections, Product } from "@/types/catalog";

/** Valeurs par défaut des options à choix (les champs texte restent vides). */
export function getDefaultSelections(product: Product): OptionSelections {
  const selections: OptionSelections = {};
  for (const option of product.options) {
    selections[option.id] = option.kind === "choice" ? option.defaultValue : "";
  }
  return selections;
}

function findChoice(option: ChoiceOption, value: string | undefined) {
  return option.choices.find((c) => c.value === value);
}

/** Prix unitaire = prix de base + suppléments des choix sélectionnés. */
export function computeUnitPrice(product: Product, selections: OptionSelections): number {
  let total = product.basePrice;
  for (const option of product.options) {
    if (option.kind !== "choice") continue;
    total += findChoice(option, selections[option.id])?.priceDelta ?? 0;
  }
  return total;
}

/** Vrai si un prix ou un supplément entrant dans le calcul n'est pas encore confirmé. */
export function hasProvisionalPricing(product: Product): boolean {
  return (
    product.priceIsProvisional ||
    product.options.some((o) => o.kind === "choice" && o.provisional && o.choices.some((c) => c.priceDelta > 0))
  );
}

/** Liste lisible des options renseignées : [["Matériau", "Carton pailleté"], …]. */
export function describeSelections(
  product: Product,
  selections: OptionSelections,
): [label: string, value: string][] {
  const lines: [string, string][] = [];
  for (const option of product.options) {
    const raw = selections[option.id]?.trim();
    if (!raw) continue;
    const value = option.kind === "choice" ? (findChoice(option, raw)?.label ?? raw) : raw;
    lines.push([option.label, value]);
  }
  return lines;
}
