import { z } from "zod";
import { deliveryModes, paymentMethods, type CheckoutValues, type DeliveryMode, type PaymentMethod } from "./checkout";

/**
 * Coordonnées mémorisées sur l'appareil du client, UNIQUEMENT s'il le demande
 * (case « Mémoriser mes coordonnées »). Elles peuvent être oubliées à tout moment.
 */

const KEY = "golden-cake-coordonnees";

const rememberedSchema = z.object({
  name: z.string().max(80),
  phone: z.string().max(20),
  email: z.string().max(120),
  delivery: z.enum(Object.keys(deliveryModes) as [DeliveryMode, ...DeliveryMode[]]),
  address: z.string().max(200),
  city: z.string().max(80),
  payment: z.enum(Object.keys(paymentMethods) as [PaymentMethod, ...PaymentMethod[]]),
});

export type RememberedCustomer = z.infer<typeof rememberedSchema>;

export function loadCustomer(): RememberedCustomer | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = rememberedSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

export function saveCustomer(values: CheckoutValues): void {
  const parsed = rememberedSchema.safeParse(values);
  if (!parsed.success) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(parsed.data));
  } catch {
    // stockage indisponible : on ignore
  }
}

export function forgetCustomer(): void {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    // ignoré
  }
}
