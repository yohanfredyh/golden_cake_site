"use client";

import { prepareImage } from "@/features/configurator/prepare-image";
import { getBrowserClient } from "@/lib/supabase/browser";

/** Plus grand côté des photos du site (suffisant pour les écrans haute densité). */
const PUBLIC_PHOTO_MAX_SIDE = 2000;

export type UploadedPhoto = { path: string; url: string; width: number; height: number };

/**
 * Valide, nettoie (ré-encodage sans métadonnées) puis dépose une photo dans un
 * espace public. Seul un administrateur connecté y est autorisé (règles RLS).
 */
export async function uploadPublicPhoto(bucket: "product-images" | "gallery", folder: "products" | "items", file: File): Promise<UploadedPhoto> {
  const supabase = getBrowserClient();
  if (!supabase) throw new Error("Le backend n'est pas connecté.");
  const prepared = await prepareImage(file, { maxSide: PUBLIC_PHOTO_MAX_SIDE });
  try {
    const extension = prepared.file.type === "image/png" ? "png" : "jpg";
    const path = `${folder}/${crypto.randomUUID()}.${extension}`;
    const { error } = await supabase.storage
      .from(bucket)
      .upload(path, prepared.file, { contentType: prepared.file.type, cacheControl: "31536000", upsert: false });
    if (error) throw new Error(`Envoi impossible : ${error.message}`);
    const url = supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl;
    return { path, url, width: prepared.width, height: prepared.height };
  } finally {
    URL.revokeObjectURL(prepared.url);
  }
}

/** Supprime une photo déposée mais finalement non utilisée. */
export async function removePublicPhoto(bucket: "product-images" | "gallery", path: string) {
  await getBrowserClient()?.storage.from(bucket).remove([path]);
}
