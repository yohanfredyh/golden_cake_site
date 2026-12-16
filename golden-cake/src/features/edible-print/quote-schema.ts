import { z } from "zod";

export const printSubjects = {
  photo: "Photo",
  logo: "Logo",
  personnage: "Personnage / illustration",
  texte: "Texte / message",
  autre: "Autre",
} as const;

export type PrintSubject = keyof typeof printSubjects;

const noMarkup = (v: string) => !/[<>]/.test(v);

/** Téléphone : 8 à 15 chiffres, espaces, points, tirets et « + » initial tolérés. */
export const phoneSchema = z
  .string()
  .trim()
  .min(1, "Votre numéro est requis")
  .refine((v) => /^\+?[\d\s.-]+$/.test(v), "Numéro invalide")
  .refine((v) => {
    const digits = v.replace(/\D/g, "").length;
    return digits >= 8 && digits <= 15;
  }, "Numéro invalide");

export const quoteSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Votre nom est requis")
    .max(80, "80 caractères maximum")
    .refine(noMarkup, "Caractères non autorisés"),
  phone: phoneSchema,
  subject: z.enum(Object.keys(printSubjects) as [PrintSubject, ...PrintSubject[]], {
    error: "Choisissez un type d'impression",
  }),
  sheets: z.coerce
    .number({ error: "Nombre invalide" })
    .int("Nombre entier attendu")
    .min(1, "Au moins 1 feuille")
    .max(50, "50 feuilles maximum — contactez-nous pour plus"),
  eventDate: z
    .string()
    .trim()
    .refine((v) => v === "" || !Number.isNaN(Date.parse(v)), "Date invalide"),
  message: z.string().trim().max(600, "600 caractères maximum").refine(noMarkup, "Caractères non autorisés"),
});

export type QuoteInput = z.input<typeof quoteSchema>;
export type QuoteValues = z.output<typeof quoteSchema>;

function formatDateFr(iso: string): string {
  const [y, m, d] = iso.split("-");
  return y && m && d ? `${d}/${m}/${y}` : iso;
}

export function buildQuoteMessage(values: QuoteValues): string {
  const lines = [
    "Bonjour Golden Cake, je souhaite un devis pour une impression comestible.",
    "",
    `Nom : ${values.name}`,
    `Téléphone : ${values.phone}`,
    `Type d'impression : ${printSubjects[values.subject]}`,
    `Format : A4 (21 × 29,7 cm)`,
    `Nombre de feuilles : ${values.sheets}`,
  ];
  if (values.eventDate) lines.push(`Date de l'événement : ${formatDateFr(values.eventDate)}`);
  if (values.message) lines.push("", `Précisions : ${values.message}`);
  lines.push("", "Je vous envoie mon image dans cette conversation.");
  return lines.join("\n");
}
