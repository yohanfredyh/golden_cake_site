"use server";

import { updateTag } from "next/cache";
import { z } from "zod";
import { buckets } from "@/lib/supabase/env";
import { DENIED, getAdmin, type ActionResult } from "../auth";
import { fieldErrors, gallerySchema, readTestimonialForm } from "../schemas";

const uuid = z.uuid();

/* ─── Témoignages ─────────────────────────────────────────────── */

export async function saveTestimonial(id: string | null, _prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (id !== null && !uuid.safeParse(id).success) return { ok: false, message: "Témoignage introuvable." };
  const parsed = readTestimonialForm(formData);
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", errors: fieldErrors(parsed.error) };

  const query = id
    ? admin.supabase.from("testimonials").update(parsed.data).eq("id", id)
    : admin.supabase.from("testimonials").insert(parsed.data);
  const { error } = await query;
  if (error) return { ok: false, message: `Enregistrement impossible : ${error.message}` };
  updateTag("testimonials");
  return { ok: true, message: id ? "Témoignage mis à jour." : "Témoignage ajouté." };
}

export async function deleteTestimonial(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!uuid.safeParse(id).success) return { ok: false, message: "Témoignage introuvable." };
  const { error } = await admin.supabase.from("testimonials").delete().eq("id", id);
  if (error) return { ok: false, message: `Suppression impossible : ${error.message}` };
  updateTag("testimonials");
  return { ok: true, message: "Témoignage supprimé." };
}

/* ─── Galerie ─────────────────────────────────────────────────── */

/** Enregistre une photo déjà déposée dans l'espace « gallery » par le navigateur admin. */
export async function createGalleryItem(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  const parsed = gallerySchema.safeParse({
    title: formData.get("title") ?? "",
    occasion: formData.get("occasion"),
    category: formData.get("category"),
    image_path: formData.get("image_path") ?? "",
    width: formData.get("width"),
    height: formData.get("height"),
  });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", errors: fieldErrors(parsed.error) };
  const { error } = await admin.supabase.from("gallery_items").insert(parsed.data);
  if (error) return { ok: false, message: `Enregistrement impossible : ${error.message}` };
  updateTag("gallery");
  return { ok: true, message: "Photo ajoutée à la galerie." };
}

export async function setGalleryPublished(id: string, published: boolean): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!uuid.safeParse(id).success || typeof published !== "boolean") return { ok: false, message: "Requête invalide." };
  const { error } = await admin.supabase.from("gallery_items").update({ published }).eq("id", id);
  if (error) return { ok: false, message: `Mise à jour impossible : ${error.message}` };
  updateTag("gallery");
  return { ok: true, message: published ? "Photo publiée." : "Photo masquée." };
}

export async function deleteGalleryItem(id: string): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!uuid.safeParse(id).success) return { ok: false, message: "Photo introuvable." };
  const { data, error } = await admin.supabase.from("gallery_items").delete().eq("id", id).select("image_path").maybeSingle();
  if (error) return { ok: false, message: `Suppression impossible : ${error.message}` };
  if (data?.image_path) await admin.supabase.storage.from(buckets.gallery).remove([data.image_path]);
  updateTag("gallery");
  return { ok: true, message: "Photo supprimée." };
}
