import { cacheLife, cacheTag } from "next/cache";
import { siteConfig } from "@/lib/site-config";
import { buckets, publicStorageUrl } from "@/lib/supabase/env";
import { createPublicClient } from "@/lib/supabase/public";
import type { Occasion, ProductCategory, Testimonial } from "@/types/catalog";

/* ─── Coordonnées ─────────────────────────────────────────────── */

export type ContactInfo = {
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  city: string | null;
  openingHours: string | null;
  social: { instagram: string | null; facebook: string | null; tiktok: string | null };
};

/**
 * Coordonnées affichées sur le site : valeurs saisies dans l'administration,
 * à défaut celles des variables d'environnement. Aucune valeur n'est inventée.
 */
export async function getContactInfo(): Promise<ContactInfo> {
  "use cache";
  cacheLife("hours");
  cacheTag("settings");
  const env = siteConfig.contact;
  const fallback: ContactInfo = {
    whatsapp: env.whatsapp,
    phone: env.phone,
    email: env.email,
    address: env.address,
    city: env.city,
    openingHours: env.openingHours,
    social: { ...siteConfig.social },
  };
  const supabase = createPublicClient();
  if (!supabase) return fallback;

  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Lecture des paramètres impossible : ${error.message}`);
  if (!data) return fallback;
  return {
    whatsapp: env.whatsapp,
    phone: data.contact_phone ?? fallback.phone,
    email: data.contact_email ?? fallback.email,
    address: data.address ?? fallback.address,
    city: data.city ?? fallback.city,
    openingHours: data.opening_hours ?? fallback.openingHours,
    social: {
      instagram: data.instagram_url ?? fallback.social.instagram,
      facebook: data.facebook_url ?? fallback.social.facebook,
      tiktok: data.tiktok_url ?? fallback.social.tiktok,
    },
  };
}

/* ─── Témoignages ─────────────────────────────────────────────── */

/** Témoignages publiés depuis l'administration (aucun témoignage n'est inventé). */
export async function getPublishedTestimonials(limit = 6): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author, occasion, quote, rating")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Lecture des témoignages impossible : ${error.message}`);
  return data.map((t) => ({
    id: t.id,
    author: t.author,
    occasion: t.occasion ?? undefined,
    quote: t.quote,
    rating: t.rating && t.rating >= 1 && t.rating <= 5 ? (t.rating as Testimonial["rating"]) : undefined,
  }));
}

/* ─── Galerie ─────────────────────────────────────────────────── */

export type GalleryItem = {
  id: string;
  title: string;
  occasion: Occasion | null;
  category: ProductCategory | null;
  url: string;
  width: number;
  height: number;
};

/** Photos des réalisations publiées depuis l'administration. */
export async function getGalleryItems(limit = 60): Promise<GalleryItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("gallery");
  const supabase = createPublicClient();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("gallery_items")
    .select("id, title, occasion, category, image_path, width, height")
    .eq("published", true)
    .order("sort_order")
    .order("created_at", { ascending: false })
    .limit(limit);
  if (error) throw new Error(`Lecture de la galerie impossible : ${error.message}`);
  return data.flatMap((g) => {
    const url = publicStorageUrl(buckets.gallery, g.image_path);
    return url
      ? [{
          id: g.id,
          title: g.title,
          occasion: (g.occasion as Occasion | null) ?? null,
          category: (g.category as ProductCategory | null) ?? null,
          url,
          width: g.width,
          height: g.height,
        }]
      : [];
  });
}
