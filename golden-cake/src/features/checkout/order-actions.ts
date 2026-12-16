"use server";

import { randomInt } from "node:crypto";
import { z } from "zod";
import { CART_LIMITS, cartItemSchema, cartTotals, resolveCartLines } from "@/features/cart/cart-logic";
import { describeSelections, hasProvisionalPricing } from "@/features/catalog/pricing";
import { buckets } from "@/lib/supabase/env";
import { ORDER_LIMITS, consumeRateLimit } from "@/lib/security/rate-limit";
import { createServiceClient } from "@/lib/supabase/admin";
import { getAllProducts } from "@/services/catalog";
import { buildCheckoutSchema, createOrderReference, parseFrDate } from "./checkout";

/**
 * Enregistrement des commandes (serveur).
 *
 * Sécurité :
 *  - le panier envoyé par le navigateur est revalidé (schéma, produits existants
 *    et disponibles, options valides) et les PRIX SONT RECALCULÉS ici ;
 *  - la commande est créée avec la clé secrète, jamais exposée au navigateur ;
 *  - les images sont déposées via des liens signés à usage unique, dans un
 *    espace de stockage privé (taille et type limités par la configuration).
 *  - le nombre de commandes par client est limité (protection contre les abus) ;
 *  - Aucun paiement n'est effectué ici : il est confirmé avec Golden Cake.
 */

const imageMetaSchema = z.object({
  type: z.enum(["image/jpeg", "image/png"]),
  size: z.number().int().min(1).max(12 * 1024 * 1024),
  width: z.number().int().min(1).max(20000),
  height: z.number().int().min(1).max(20000),
});

const payloadSchema = z.object({
  values: z.unknown(),
  items: z.array(cartItemSchema).min(1).max(CART_LIMITS.maxItems),
  images: z.record(z.string().max(64), imageMetaSchema),
});

export type SubmitOrderResult =
  | {
      ok: true;
      reference: string;
      total: number;
      provisional: boolean;
      uploads: { itemId: string; path: string; token: string }[];
    }
  | { ok: false; reason: "not-configured" | "invalid" | "limited" | "error"; message: string };

/** Date minimale acceptée : la veille (UTC), pour tolérer les fuseaux horaires des clients. */
function minimumDate(): string {
  return new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
}

export async function submitOrder(payload: unknown): Promise<SubmitOrderResult> {
  const supabase = createServiceClient();
  if (!supabase) return { ok: false, reason: "not-configured", message: "Enregistrement en ligne non connecté." };

  const parsed = payloadSchema.safeParse(payload);
  if (!parsed.success) return { ok: false, reason: "invalid", message: "Panier invalide : rechargez la page." };
  const values = buildCheckoutSchema(minimumDate()).safeParse(parsed.data.values);
  if (!values.success) return { ok: false, reason: "invalid", message: "Coordonnées invalides : vérifiez le formulaire." };

  if (!(await consumeRateLimit(ORDER_LIMITS))) {
    return {
      ok: false,
      reason: "limited",
      message: "Trop de commandes envoyées en peu de temps depuis cette connexion. Réessayez plus tard ou envoyez votre commande sur WhatsApp.",
    };
  }

  const lines = resolveCartLines(parsed.data.items, await getAllProducts());
  const totals = cartTotals(lines);
  if (totals.blocked > 0) {
    return { ok: false, reason: "invalid", message: "Certains articles ont changé ou ne sont plus disponibles : retournez au panier." };
  }
  const provisional = totals.orderable.some((l) => l.product && hasProvisionalPricing(l.product));
  const v = values.data;
  const desiredDate = parseFrDate(v.date);
  if (!desiredDate) return { ok: false, reason: "invalid", message: "Date invalide." };

  for (let attempt = 0; attempt < 3; attempt++) {
    const reference = createOrderReference(new Date(), () => randomInt(1_000_000) / 1_000_000);
    const items = totals.orderable.map((line, index) => {
      const meta = line.item.imageId ? parsed.data.images[line.item.imageId] : undefined;
      const withImage = Boolean(meta && line.product?.category === "impression-comestible");
      return {
        line,
        meta: withImage ? meta : undefined,
        row: {
          position: index + 1,
          product_id: line.product!.id,
          product_name: line.product!.name,
          category: line.product!.category,
          selections: line.selections,
          options_text: describeSelections(line.product!, line.selections),
          quantity: line.item.quantity,
          unit_price: line.unitPrice,
          image_path: withImage ? `${reference}/${index + 1}.${meta!.type === "image/png" ? "png" : "jpg"}` : null,
          image_info: withImage ? { width: meta!.width, height: meta!.height, type: meta!.type, size: meta!.size } : null,
        },
      };
    });

    const { error } = await supabase.rpc("place_order", {
      p_order: {
        reference,
        customer_name: v.name.trim(),
        customer_phone: v.phone.trim(),
        customer_email: v.email?.trim() ?? "",
        delivery: v.delivery,
        address: v.delivery === "livraison" ? v.address.trim() : "",
        city: v.delivery === "livraison" ? v.city.trim() : "",
        desired_date: desiredDate,
        payment_method: v.payment,
        notes: v.notes?.trim() ?? "",
        total: totals.subtotal,
        price_is_provisional: provisional,
      },
      p_items: items.map((i) => i.row),
    });
    if (error?.code === "23505") continue; // référence déjà prise : on en tire une autre
    if (error) {
      console.error("place_order", error.message);
      return { ok: false, reason: "error", message: "La commande n'a pas pu être enregistrée." };
    }

    const uploads: { itemId: string; path: string; token: string }[] = [];
    for (const { line, row } of items) {
      if (!row.image_path) continue;
      const { data, error: signError } = await supabase.storage.from(buckets.orderImages).createSignedUploadUrl(row.image_path);
      if (!signError && data) uploads.push({ itemId: line.item.id, path: row.image_path, token: data.token });
    }
    return { ok: true, reference, total: totals.subtotal, provisional, uploads };
  }
  return { ok: false, reason: "error", message: "La commande n'a pas pu être enregistrée." };
}

const referenceSchema = z.string().regex(/^GC-\d{6}-[A-Z2-9]{4}$/);

/** Marque les images effectivement déposées ; renvoie leur nombre. */
export async function confirmOrderImages(reference: string): Promise<number> {
  const supabase = createServiceClient();
  if (!supabase || !referenceSchema.safeParse(reference).success) return 0;

  const { data: order } = await supabase.from("orders").select("id").eq("reference", reference).maybeSingle();
  if (!order) return 0;
  const { data: files } = await supabase.storage.from(buckets.orderImages).list(reference, { limit: 100 });
  const present = new Set((files ?? []).map((f) => `${reference}/${f.name}`));
  if (present.size === 0) return 0;

  const { data } = await supabase
    .from("order_items")
    .update({ image_uploaded: true })
    .eq("order_id", order.id)
    .in("image_path", [...present])
    .select("id");
  return data?.length ?? 0;
}
