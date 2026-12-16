import { z } from "zod";
import type { ProductOption } from "@/types/catalog";

/**
 * Construit dynamiquement le schéma Zod de validation des options d'un produit.
 * Utilisé côté client (formulaire) et, plus tard, côté serveur (commande).
 */
export function buildSelectionSchema(options: ProductOption[]) {
  const shape: Record<string, z.ZodType<string, string>> = {};

  for (const option of options) {
    switch (option.kind) {
      case "text": {
        const base = z
          .string()
          .trim()
          .max(option.maxLength, `${option.maxLength} caractères maximum`)
          // Pas de balises ni de caractères de contrôle dans les textes imprimés.
          .refine((v) => !/[<>\u0000-\u001F]/.test(v), "Caractères non autorisés");
        shape[option.id] = option.required ? base.min(1, "Ce champ est requis") : base;
        break;
      }
      case "number": {
        shape[option.id] = z
          .string()
          .trim()
          .refine((v) => (option.required ? v.length > 0 : true), "Ce champ est requis")
          .refine((v) => {
            if (v === "") return true;
            const n = Number(v);
            return Number.isInteger(n) && n >= option.min && n <= option.max;
          }, `Entre ${option.min} et ${option.max}`);
        break;
      }
      case "choice": {
        const values = option.choices.map((c) => c.value);
        shape[option.id] = z
          .string()
          .refine((v) => values.includes(v), "Choix invalide");
        break;
      }
    }
  }

  return z.object(shape);
}
