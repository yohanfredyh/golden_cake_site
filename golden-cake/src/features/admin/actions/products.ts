"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { buckets } from "@/lib/supabase/env";
import { DENIED, getAdmin, type ActionResult } from "../auth";
import { fieldErrors, readProductForm } from "../schemas";

const PRODUCT_ID = /^[A-Za-z0-9-]{1,64}$/;

/** Crée (id null) ou met à jour un produit. */
export async function saveProduct(id: string | null, _prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (id !== null && !PRODUCT_ID.test(id)) return { ok: false, message: "Produit introuvable." };

  const parsed = readProductForm(formData);
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", errors: fieldErrors(parsed.error) };
  const v = parsed.data;
  const row = {
    slug: v.slug,
    category: v.category,
    name: v.name,
    short_description: v.shortDescription,
    description: v.description,
    details: v.details,
    occasions: v.occasions,
    fields: v.fields,
    base_price: v.basePrice,
    price_is_provisional: v.priceIsProvisional,
    illustration: v.illustration,
    photo_path: v.photoPath,
    featured: v.featured,
    published: v.published,
    available: v.available,
    sort_order: v.sortOrder,
  };

  const { supabase } = admin;
  let previousPhoto: string | null = null;
  let savedId = id;
  if (id) {
    const { data: current } = await supabase.from("products").select("photo_path").eq("id", id).maybeSingle();
    if (!current) return { ok: false, message: "Produit introuvable." };
    previousPhoto = current.photo_path;
    const { error } = await supabase.from("products").update(row).eq("id", id);
    if (error) return dbError(error);
  } else {
    const { data, error } = await supabase.from("products").insert(row).select("id").single();
    if (error) return dbError(error);
    savedId = data.id;
  }

  if (previousPhoto && previousPhoto !== v.photoPath) {
    await supabase.storage.from(buckets.productImages).remove([previousPhoto]);
  }
  updateTag("products");
  if (!id) redirect(`/admin/produits/${savedId}?cree=1`);
  return { ok: true, message: "Produit enregistré. Le site public est à jour." };
}

/** Bascule rapide disponible / publié depuis la liste. */
export async function setProductFlag(id: string, flag: "available" | "published" | "featured", value: boolean): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!PRODUCT_ID.test(id) || typeof value !== "boolean") return { ok: false, message: "Requête invalide." };
  const patch =
    flag === "available" ? { available: value } : flag === "published" ? { published: value } : flag === "featured" ? { featured: value } : null;
  if (!patch) return { ok: false, message: "Requête invalide." };
  const { error } = await admin.supabase.from("products").update(patch).eq("id", id);
  if (error) return dbError(error);
  updateTag("products");
  return { ok: true, message: "Mis à jour." };
}

export async function deleteProduct(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!PRODUCT_ID.test(id)) return { ok: false, message: "Produit introuvable." };
  const { data, error } = await admin.supabase.from("products").delete().eq("id", id).select("photo_path").maybeSingle();
  if (error) return dbError(error);
  if (data?.photo_path) await admin.supabase.storage.from(buckets.productImages).remove([data.photo_path]);
  updateTag("products");
  redirect("/admin/produits?supprime=1");
}

function dbError(error: { code?: string; message: string }): ActionResult {
  if (error.code === "23505") {
    return { ok: false, message: "Cet identifiant d'URL est déjà utilisé.", errors: { slug: "Déjà utilisé par un autre produit" } };
  }
  return { ok: false, message: `Enregistrement impossible : ${error.message}` };
}
