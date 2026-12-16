import { cacheLife, cacheTag } from "next/cache";
import type { Testimonial } from "@/types/catalog";

/**
 * Témoignages clients publiés.
 *
 * Les témoignages seront saisis par Golden Cake depuis l'espace administrateur
 * (Phase 10). Aucun témoignage n'est inventé : tant qu'il n'y en a pas, la
 * liste est vide et la section correspondante n'est pas affichée.
 */
export async function getPublishedTestimonials(): Promise<Testimonial[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("testimonials");
  return [];
}
