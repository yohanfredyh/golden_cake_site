import type { MessageFormat } from "@/lib/whatsapp";
import { z } from "zod";
import type { CartLine } from "@/features/cart/cart-logic";
import { phoneSchema } from "@/features/edible-print/quote-schema";
import { buildOrderMessage } from "@/features/orders/whatsapp-messages";

/**
 * Validation et message de la commande.
 * Aucun paiement n'est effectué en ligne : le client indique seulement son moyen
 * de paiement préféré, que Golden Cake confirme ensuite avec lui.
 */

export const deliveryModes = {
  retrait: "Retrait chez Golden Cake",
  livraison: "Livraison",
} as const;
export type DeliveryMode = keyof typeof deliveryModes;

export const paymentMethods = {
  wave: "Wave",
  "orange-money": "Orange Money",
  especes: "Espèces (au retrait ou à la livraison)",
} as const;
export type PaymentMethod = keyof typeof paymentMethods;

const noMarkup = (v: string) => !/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);
const text = (max: number) =>
  z.string().trim().max(max, `${max} caractères maximum`).refine(noMarkup, "Caractères non autorisés");

/** Date du jour au format AAAA-MM-JJ (fuseau du navigateur). */
export function localISODate(date: Date): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

/* ─── Dates au format français jj/mm/aa ───────────────────────── */

/** Met en forme la saisie : chiffres seuls, « / » insérés automatiquement (jj/mm/aa ou jj/mm/aaaa). */
export function maskFrDate(input: string): string {
  const digits = input.replace(/\D/g, "").slice(0, 8);
  return [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join("/");
}

/** « 20/12/26 » ou « 20/12/2026 » → « 2026-12-20 » ; null si la date n'existe pas. */
export function parseFrDate(value: string): string | null {
  const match = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2}|\d{4})$/.exec(value.trim());
  if (!match) return null;
  const [, d, m, y] = match;
  const day = Number(d);
  const month = Number(m);
  const year = y.length === 2 ? 2000 + Number(y) : Number(y);
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCFullYear() !== year || date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${year}-${pad(month)}-${pad(day)}`;
}

/** « 2026-12-20 » → « 20/12/26 ». */
export function formatFrShortDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y.slice(2)}`;
}

export function buildCheckoutSchema(today: string) {
  return z
    .object({
      name: text(80).pipe(z.string().min(2, "Votre nom est requis")),
      phone: phoneSchema,
      email: z.union([z.literal(""), z.email("Adresse e-mail invalide").max(120)]),
      delivery: z.enum(Object.keys(deliveryModes) as [DeliveryMode, ...DeliveryMode[]], { error: "Choisissez un mode de réception" }),
      address: text(200),
      city: text(80),
      date: z
        .string()
        .trim()
        .min(1, "Indiquez la date souhaitée")
        .refine((v) => parseFrDate(v) !== null, "Date invalide : format attendu jj/mm/aa (ex. 20/12/26)")
        .refine((v) => (parseFrDate(v) ?? "") >= today, "La date doit être aujourd'hui ou plus tard"),
      payment: z.enum(Object.keys(paymentMethods) as [PaymentMethod, ...PaymentMethod[]], { error: "Choisissez un moyen de paiement" }),
      notes: text(500),
      consent: z.boolean().refine((v) => v, "Merci d'accepter d'être recontacté(e) pour confirmer la commande"),
    })
    .superRefine((values, ctx) => {
      if (values.delivery === "livraison") {
        if (values.address.length < 5) ctx.addIssue({ code: "custom", path: ["address"], message: "Indiquez l'adresse de livraison" });
        if (values.city.length < 2) ctx.addIssue({ code: "custom", path: ["city"], message: "Indiquez le quartier ou la ville" });
      }
    });
}

export type CheckoutValues = z.input<ReturnType<typeof buildCheckoutSchema>>;

/** Référence lisible : GC-AAMMJJ-XXXX (caractères sans ambiguïté). */
export function createOrderReference(date: Date, random: () => number = Math.random): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const code = Array.from({ length: 4 }, () => alphabet[Math.floor(random() * alphabet.length)]).join("");
  const ymd = localISODate(date).slice(2).replace(/-/g, "");
  return `GC-${ymd}-${code}`;
}

const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « samedi 20 décembre 2026 » (sans Intl : résultat identique partout). */
export function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split("-").map(Number);
  const weekday = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
  return `${DAYS[weekday]} ${d === 1 ? "1er" : d} ${MONTHS[m - 1]} ${y}`;
}

function dateLine(value: string): string {
  const iso = parseFrDate(value);
  return iso ? `${formatFrShortDate(iso)} (${formatDateFr(iso)})` : value;
}

export function buildCheckoutMessage(input: {
  reference: string;
  values: CheckoutValues;
  lines: CartLine[];
  provisionalPrice: boolean;
  /** Images jointes localement (nombre d'impressions avec image). */
  imageCount: number;
  /** Images déjà transmises avec la commande enregistrée sur le site. */
  uploadedImageCount?: number;
  format?: MessageFormat;
}): string {
  const { values, lines } = input;
  const details = [
    "Mes coordonnées :",
    `   - Nom : ${values.name.trim()}`,
    `   - Téléphone : ${values.phone.trim()}`,
    ...(values.email ? [`   - E-mail : ${values.email.trim()}`] : []),
    `   - Réception : ${deliveryModes[values.delivery as DeliveryMode]}`,
    ...(values.delivery === "livraison"
      ? [`   - Adresse : ${values.address.trim()}, ${values.city.trim()}`, "   - Frais de livraison : à confirmer"]
      : []),
    `   - Date souhaitée : ${dateLine(values.date)} (à confirmer selon disponibilité)`,
    `   - Paiement souhaité : ${paymentMethods[values.payment as PaymentMethod]} (modalités à confirmer avec vous)`,
    ...(values.notes?.trim() ? [`   - Remarques : ${values.notes.trim()}`] : []),
  ];

  const missingImages = lines.filter((l) => l.missingImage).length;
  const uploaded = Math.min(input.uploadedImageCount ?? 0, input.imageCount);
  const totalImages = input.imageCount - uploaded + missingImages;
  const notes = [
    uploaded > 0
      ? `${uploaded > 1 ? `Mes ${uploaded} images ont été transmises` : "Mon image a été transmise"} avec la commande enregistrée sur le site.`
      : null,
    totalImages > 0 ? `Je vous envoie ${totalImages > 1 ? `les ${totalImages} images` : "l'image"} juste après ce message.` : null,
  ].filter(Boolean);
  return buildOrderMessage({
    items: lines
      .filter((l) => l.product)
      .map((l) => ({
        product: l.product!,
        selections: l.selections,
        quantity: l.item.quantity,
        unitPrice: l.unitPrice,
        extraLines: l.product!.category === "impression-comestible" ? ["Image : envoyée dans cette conversation"] : [],
      })),
    provisionalPrice: input.provisionalPrice,
    intro: `Bonjour Golden Cake, voici ma commande n° ${input.reference} :`,
    format: input.format,
    details,
    note: notes.length ? notes.join("\n") : undefined,
  });
}
