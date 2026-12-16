import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { ORDER_STATUSES, PAYMENT_STATUSES, type OrderStatus } from "./schemas";

/** Utilitaires d'affichage de l'administration (purs, testables). */

export function isOrderStatus(value: unknown): value is OrderStatus {
  return typeof value === "string" && Object.hasOwn(ORDER_STATUSES, value);
}

export function orderStatusLabel(value: string): string {
  return isOrderStatus(value) ? ORDER_STATUSES[value] : value;
}

export function paymentStatusLabel(value: string): string {
  return Object.hasOwn(PAYMENT_STATUSES, value) ? PAYMENT_STATUSES[value as keyof typeof PAYMENT_STATUSES] : value;
}

/**
 * Numéro WhatsApp du client au format international.
 * Un numéro sénégalais saisi sans indicatif (« 77 123 45 67 ») reçoit le +221 ;
 * un numéro commençant par « + » ou « 00 » est gardé tel quel.
 */
export function customerWhatsAppNumber(phone: string): string | null {
  const trimmed = phone.trim();
  let digits = trimmed.replace(/\D/g, "");
  if (trimmed.startsWith("00")) digits = digits.slice(2);
  else if (!trimmed.startsWith("+") && /^[37]\d{8}$/.test(digits)) digits = `221${digits}`;
  return digits.length >= 8 && digits.length <= 15 ? digits : null;
}

export function customerWhatsAppUrl(phone: string, customerName: string, reference: string): string | null {
  const number = customerWhatsAppNumber(phone);
  if (!number) return null;
  const firstName = customerName.trim().split(/\s+/)[0] ?? "";
  return buildWhatsAppUrl(
    number,
    `Bonjour ${firstName}, ici Golden Cake au sujet de votre commande ${reference}.`,
  );
}

const dateTime = new Intl.DateTimeFormat("fr-FR", {
  timeZone: "Africa/Dakar",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** « 16/12/2026 14:05 » (heure de Dakar). */
export function formatDateTimeFr(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? iso : dateTime.format(date);
}

/** « 2026-12-20 » → « 20/12/2026 ». */
export function formatIsoDateFr(iso: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  return match ? `${match[3]}/${match[2]}/${match[1]}` : iso;
}

/** Lignes d'options enregistrées avec la commande : [["Matériau", "Carton"], …]. */
export function readOptionsText(value: unknown): [string, string][] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is [string, string] =>
      Array.isArray(entry) && entry.length === 2 && typeof entry[0] === "string" && typeof entry[1] === "string",
  );
}

/** Lecture prudente des informations techniques d'une image de commande. */
export function readImageInfo(value: unknown): { width: number; height: number; type: string; size: number } | null {
  if (!value || typeof value !== "object") return null;
  const v = value as Record<string, unknown>;
  if (typeof v.width !== "number" || typeof v.height !== "number") return null;
  return {
    width: v.width,
    height: v.height,
    type: typeof v.type === "string" ? v.type : "",
    size: typeof v.size === "number" ? v.size : 0,
  };
}

/** Nombre de page valide (1 par défaut). */
export function parsePage(value: unknown): number {
  const n = typeof value === "string" ? Number.parseInt(value, 10) : NaN;
  return Number.isFinite(n) && n >= 1 && n <= 10_000 ? n : 1;
}
