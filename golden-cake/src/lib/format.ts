/**
 * Formatage des prix en Franc CFA (XOF).
 *
 * Le XOF n'a pas de subdivision : les montants sont toujours des entiers.
 * On évite volontairement `Intl.NumberFormat` pour l'affichage, car son
 * résultat peut varier entre le serveur (Node) et le navigateur, ce qui
 * provoque des erreurs d'hydratation React.
 */

const NBSP = " ";

/** Arrondit et regroupe les milliers : 15000 → "15 000". */
export function formatNumberFr(value: number): string {
  if (!Number.isFinite(value)) return "0";
  const rounded = Math.round(value);
  const sign = rounded < 0 ? "-" : "";
  const digits = Math.abs(rounded).toString();
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
}

/** 15000 → "15 000 FCFA" */
export function formatXOF(amount: number): string {
  return `${formatNumberFr(amount)}${NBSP}FCFA`;
}
