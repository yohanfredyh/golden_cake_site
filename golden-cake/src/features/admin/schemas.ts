import { z } from "zod";
import { isFieldPresetId, fieldPresets, priceableOptions } from "@/features/catalog/fields";
import { isIllustrationKey } from "@/services/product-mapper";
import type { ProductCategory } from "@/types/catalog";

/**
 * Validation des formulaires de l'administration (pure, testable).
 * Toutes les données envoyées par le navigateur sont revalidées ici, côté serveur.
 */

export function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}

const noTags = (v: string) => !/[<>\u0000-\u0008\u000B\u000C\u000E-\u001F]/.test(v);
const text = (max: number) => z.string().trim().max(max, `${max} caractères maximum`).refine(noTags, "Caractères non autorisés");
const optionalText = (max: number) => text(max).transform((v) => v || null);
const checkbox = z.preprocess((v) => v === "on" || v === "true", z.boolean());
const integer = (min: number, max: number, label: string) =>
  z.preprocess(
    (v) => (typeof v === "string" ? v.replace(/[\s\u202F\u00A0]/g, "") : v),
    z.coerce.number({ error: `${label} invalide` }).int(`${label} : nombre entier`).min(min, `${label} : minimum ${min}`).max(max, `${label} : maximum ${max}`),
  );

export const OCCASIONS = ["anniversaire", "mariage", "bapteme", "evenement", "professionnel"] as const;
export const CATEGORIES = ["cake-topper", "impression-comestible"] as const;

/** Transforme un nom en identifiant d'URL : « Topper à l'âge » → « topper-a-l-age ». */
export function slugify(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80)
    .replace(/-+$/g, "");
}

const PHOTO_PATH = /^products\/[a-z0-9-]{8,80}\.(jpg|png|webp)$/;
export const GALLERY_PATH = /^items\/[a-z0-9-]{8,80}\.(jpg|png|webp)$/;

export const productSchema = z
  .object({
    name: text(120).pipe(z.string().min(2, "Nom requis (2 caractères minimum)")),
    slug: z.string().trim().max(80),
    category: z.enum(CATEGORIES, { error: "Catégorie invalide" }),
    shortDescription: text(300),
    description: text(2000),
    details: text(2400).transform((v) =>
      v.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).slice(0, 12).map((l) => l.slice(0, 200)),
    ),
    occasions: z.array(z.enum(OCCASIONS)).max(OCCASIONS.length),
    fields: z.array(z.string().refine(isFieldPresetId, "Champ inconnu")).max(10),
    basePrice: integer(0, 10_000_000, "Prix"),
    priceIsProvisional: checkbox,
    illustration: z.string().refine(isIllustrationKey, "Illustration inconnue"),
    photoPath: z.string().trim().transform((v) => v || null).refine((v) => v === null || PHOTO_PATH.test(v), "Photo invalide"),
    featured: checkbox,
    published: checkbox,
    available: checkbox,
    sortOrder: integer(-10000, 10000, "Ordre"),
  })
  .transform((v) => ({
    ...v,
    slug: slugify(v.slug || v.name),
    // Ne garde que les champs compatibles avec la catégorie.
    fields: v.fields.filter((f) =>
      isFieldPresetId(f) && (fieldPresets[f].categories as readonly ProductCategory[]).includes(v.category),
    ),
  }))
  .refine((v) => v.slug.length >= 2, { path: ["slug"], message: "Identifiant d'URL invalide" });

export type ProductInput = z.infer<typeof productSchema>;

export function readProductForm(formData: FormData) {
  return productSchema.safeParse({
    name: formData.get("name") ?? "",
    slug: formData.get("slug") ?? "",
    category: formData.get("category"),
    shortDescription: formData.get("shortDescription") ?? "",
    description: formData.get("description") ?? "",
    details: formData.get("details") ?? "",
    occasions: formData.getAll("occasions"),
    fields: formData.getAll("fields"),
    basePrice: formData.get("basePrice"),
    priceIsProvisional: formData.get("priceIsProvisional"),
    illustration: formData.get("illustration"),
    photoPath: formData.get("photoPath") ?? "",
    featured: formData.get("featured"),
    published: formData.get("published"),
    available: formData.get("available"),
    sortOrder: formData.get("sortOrder") || "0",
  });
}

/** Suppléments : seuls les couples option/choix connus du site sont acceptés. */
export function readOptionPrices(formData: FormData) {
  const rows: { option_id: string; choice_value: string; price_delta: number }[] = [];
  const errors: Record<string, string> = {};
  const amount = integer(0, 1_000_000, "Supplément");
  for (const option of priceableOptions) {
    for (const choice of option.choices) {
      const key = `price:${option.id}:${choice.value}`;
      const raw = formData.get(key);
      if (raw === null) continue;
      const parsed = amount.safeParse(raw);
      if (parsed.success) rows.push({ option_id: option.id, choice_value: choice.value, price_delta: parsed.data });
      else errors[key] = parsed.error.issues[0]?.message ?? "Invalide";
    }
  }
  return { rows, errors };
}

const httpsUrl = z
  .string()
  .trim()
  .max(300)
  .transform((v) => v || null)
  .refine((v) => v === null || /^https:\/\/[^\s<>"]+$/.test(v), "Adresse https:// attendue");

export const settingsSchema = z.object({
  contact_email: z.string().trim().max(200).transform((v) => v || null)
    .refine((v) => v === null || z.email().safeParse(v).success, "Adresse e-mail invalide"),
  contact_phone: optionalText(40),
  address: optionalText(300),
  city: optionalText(120),
  opening_hours: optionalText(200),
  instagram_url: httpsUrl,
  facebook_url: httpsUrl,
  tiktok_url: httpsUrl,
});

export function readSettingsForm(formData: FormData) {
  const get = (k: string) => formData.get(k) ?? "";
  return settingsSchema.safeParse({
    contact_email: get("contact_email"),
    contact_phone: get("contact_phone"),
    address: get("address"),
    city: get("city"),
    opening_hours: get("opening_hours"),
    instagram_url: get("instagram_url"),
    facebook_url: get("facebook_url"),
    tiktok_url: get("tiktok_url"),
  });
}

export const testimonialSchema = z.object({
  author: text(80).pipe(z.string().min(2, "Nom requis")),
  occasion: optionalText(80),
  quote: text(600).pipe(z.string().min(10, "10 caractères minimum")),
  rating: z.preprocess((v) => (v === "" || v === null ? null : v), z.coerce.number().int().min(1).max(5).nullable()),
  published: checkbox,
  sort_order: integer(-10000, 10000, "Ordre"),
});

export function readTestimonialForm(formData: FormData) {
  return testimonialSchema.safeParse({
    author: formData.get("author") ?? "",
    occasion: formData.get("occasion") ?? "",
    quote: formData.get("quote") ?? "",
    rating: formData.get("rating") ?? "",
    published: formData.get("published"),
    sort_order: formData.get("sort_order") || "0",
  });
}

export const gallerySchema = z.object({
  title: text(120).pipe(z.string().min(2, "Titre requis")),
  occasion: z.preprocess((v) => v || null, z.enum(OCCASIONS).nullable()),
  category: z.preprocess((v) => v || null, z.enum(CATEGORIES).nullable()),
  image_path: z.string().regex(GALLERY_PATH, "Image invalide"),
  width: integer(1, 20000, "Largeur"),
  height: integer(1, 20000, "Hauteur"),
});

export const ORDER_STATUSES = {
  nouvelle: "Nouvelle",
  confirmee: "Confirmée",
  "en-preparation": "En préparation",
  prete: "Prête",
  livree: "Livrée / retirée",
  annulee: "Annulée",
} as const;

export type OrderStatus = keyof typeof ORDER_STATUSES;

/** Suivi du paiement, saisi par l'équipe (aucun paiement en ligne n'est encore connecté). */
export const PAYMENT_STATUSES = {
  "a-recevoir": "À recevoir",
  acompte: "Acompte reçu",
  recu: "Payée",
  rembourse: "Remboursée",
} as const;

export type PaymentStatus = keyof typeof PAYMENT_STATUSES;

export const orderUpdateSchema = z.object({
  status: z.enum(Object.keys(ORDER_STATUSES) as [OrderStatus, ...OrderStatus[]], { error: "Statut invalide" }),
  payment_status: z.enum(Object.keys(PAYMENT_STATUSES) as [PaymentStatus, ...PaymentStatus[]], { error: "Statut de paiement invalide" }),
  payment_reference: optionalText(120),
  admin_note: optionalText(2000),
});
