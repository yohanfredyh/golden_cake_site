import { z } from "zod";
import { phoneSchema } from "@/features/edible-print/quote-schema";

export const contactSubjects = {
  question: "Question sur un produit",
  devis: "Demande de devis",
  commande: "Suivi d'une commande",
  evenement: "Événement ou entreprise",
  autre: "Autre",
} as const;
export type ContactSubject = keyof typeof contactSubjects;

const noMarkup = (v: string) => !/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Votre nom est requis").max(80, "80 caractères maximum").refine(noMarkup, "Caractères non autorisés"),
  phone: z.union([z.literal(""), phoneSchema]),
  subject: z.enum(Object.keys(contactSubjects) as [ContactSubject, ...ContactSubject[]], { error: "Choisissez un sujet" }),
  reference: z.string().trim().max(30, "30 caractères maximum").refine(noMarkup, "Caractères non autorisés"),
  message: z
    .string()
    .trim()
    .min(10, "Votre message est un peu court (10 caractères minimum)")
    .max(1000, "1000 caractères maximum")
    .refine(noMarkup, "Caractères non autorisés"),
});

export type ContactValues = z.input<typeof contactSchema>;

export function buildContactMessage(values: ContactValues): string {
  const lines = [
    `Bonjour Golden Cake, je m'appelle ${values.name.trim()}.`,
    `Sujet : ${contactSubjects[values.subject as ContactSubject]}`,
  ];
  if (values.subject === "commande" && values.reference.trim()) lines.push(`Commande n° ${values.reference.trim()}`);
  lines.push("", values.message.trim());
  if (values.phone.trim()) lines.push("", `Vous pouvez aussi me joindre au ${values.phone.trim()}.`);
  return lines.join("\n");
}
