import type { MessageFormat } from "@/lib/whatsapp";
import { describeSelections } from "@/features/catalog/pricing";
import { formatXOF } from "@/lib/format";
import type { OptionSelections, Product } from "@/types/catalog";

/**
 * Messages WhatsApp pré-remplis. Texte brut : l'encodage URL est fait par
 * `buildWhatsAppUrl`. La Phase 9 ajoutera le message de commande du panier complet.
 */

export function buildProductOrderMessage(input: {
  product: Product;
  selections: OptionSelections;
  quantity: number;
  unitPrice: number;
  provisionalPrice: boolean;
  pageUrl?: string;
  /** Phrase d'ouverture (par défaut : commande depuis une fiche produit). */
  intro?: string;
  /** Lignes ajoutées sous les options (ex. informations sur l'image). */
  extraLines?: string[];
}): string {
  const { product, selections, quantity, unitPrice, provisionalPrice, pageUrl, extraLines = [] } = input;
  const lines = [
    input.intro ?? "Bonjour Golden Cake, je souhaite commander :",
    "",
    `• ${product.name}`,
    ...describeSelections(product, selections).map(([label, value]) => `   - ${label} : ${value}`),
    ...extraLines.map((line) => `   - ${line}`),
    `   - Quantité : ${quantity}`,
    `   - Prix unitaire : ${formatXOF(unitPrice)}`,
    "",
    `Total estimé : ${formatXOF(unitPrice * quantity)}${provisionalPrice ? " (prix à confirmer)" : ""}`,
  ];
  if (pageUrl) lines.push("", `Lien du produit : ${pageUrl}`);
  lines.push("", "Merci de me confirmer la disponibilité et le délai.");
  return lines.join("\n");
}

export type OrderMessageItem = {
  product: Product;
  selections: OptionSelections;
  quantity: number;
  unitPrice: number;
  /** Lignes complémentaires (ex. informations sur l'image à envoyer). */
  extraLines?: string[];
};

/**
 * Message d'une commande de plusieurs créations (configurateur, puis panier).
 * Chaque création est numérotée avec ses options, sa quantité et son sous-total.
 */
export function buildOrderMessage(input: {
  items: OrderMessageItem[];
  provisionalPrice: boolean;
  intro?: string;
  /** Bloc d'informations après le total (ex. coordonnées du client). */
  details?: string[];
  /** Rappel affiché avant la conclusion (ex. images à envoyer). */
  note?: string;
  link?: string;
  /**
   * Forme du message : `compact` et `resume` sont utilisées automatiquement
   * quand le message complet serait trop long pour un lien WhatsApp.
   */
  format?: MessageFormat;
}): string {
  const { items, provisionalPrice, format = "complet" } = input;
  const compact = format !== "complet";
  const total = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const lines = [input.intro ?? "Bonjour Golden Cake, je souhaite commander :", ""];

  items.forEach((item, index) => {
    if (format === "resume") {
      lines.push(`${index + 1}. ${item.product.name} × ${item.quantity} — ${formatXOF(item.unitPrice * item.quantity)}`);
      return;
    }
    if (compact) {
      const options = describeSelections(item.product, item.selections).map(([, value]) => value);
      lines.push(`${index + 1}. ${item.product.name} × ${item.quantity} — ${formatXOF(item.unitPrice * item.quantity)}`);
      lines.push(`   ${[...options, ...(item.extraLines ?? [])].join(" · ")}`);
      return;
    }
    lines.push(`${index + 1}. ${item.product.name}`);
    for (const [label, value] of describeSelections(item.product, item.selections)) lines.push(`   - ${label} : ${value}`);
    for (const extra of item.extraLines ?? []) lines.push(`   - ${extra}`);
    lines.push(`   - Quantité : ${item.quantity}`);
    lines.push(`   - Prix unitaire : ${formatXOF(item.unitPrice)}`);
    if (item.quantity > 1) lines.push(`   - Sous-total : ${formatXOF(item.unitPrice * item.quantity)}`);
    lines.push("");
  });

  if (compact) lines.push("");
  lines.push(`Total estimé (${items.length} création${items.length > 1 ? "s" : ""}) : ${formatXOF(total)}${provisionalPrice ? " (prix à confirmer)" : ""}`);
  if (format === "resume") {
    lines.push("", "Ma commande est trop longue pour un seul message : je vous précise les options de chaque création (tailles, couleurs, textes…) dans la conversation.");
  }
  if (input.details?.length) lines.push("", ...input.details);
  if (input.note) lines.push("", input.note);
  if (input.link) lines.push("", `Lien : ${input.link}`);
  lines.push("", "Merci de me confirmer la disponibilité et le délai.");
  return lines.join("\n");
}

/** Relance au sujet d'une commande déjà envoyée. */
export function buildOrderFollowUpMessage(order: {
  reference: string;
  date: string;
  total: number;
  itemCount: number;
}): string {
  return [
    `Bonjour Golden Cake, je reviens vers vous au sujet de ma commande n° ${order.reference} du ${order.date}`,
    `(${order.itemCount} création${order.itemCount > 1 ? "s" : ""}, total estimé ${formatXOF(order.total)}).`,
    "",
    "Pouvez-vous me donner des nouvelles ? Merci !",
  ].join("\n");
}
