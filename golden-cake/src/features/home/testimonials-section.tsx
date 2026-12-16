import { Quote, Star } from "lucide-react";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { getPublishedTestimonials } from "@/services/testimonials";

/**
 * Témoignages clients — gérés depuis l'espace administrateur (Phase 10).
 * La section n'est pas affichée tant qu'aucun témoignage réel n'est publié.
 */
export async function TestimonialsSection() {
  const testimonials = await getPublishedTestimonials();
  if (testimonials.length === 0) return null;

  return (
    <section aria-labelledby="temoignages-title" className="bg-ivory py-24 sm:py-32">
      <Container className="flex flex-col gap-14">
        <SectionHeading id="temoignages-title" eyebrow="Ils nous ont fait confiance" title="Témoignages" />
        <ul className="grid gap-6 md:grid-cols-3">
          {testimonials.map((t) => (
            <li key={t.id}>
              <figure className="flex h-full flex-col gap-4 rounded-card border border-sand bg-cream p-8">
                <Quote className="size-6 text-deep-gold" aria-hidden="true" />
                {t.rating && (
                  <p className="flex gap-0.5" aria-label={`Note : ${t.rating} sur 5`}>
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        aria-hidden="true"
                        className={`size-4 ${i < (t.rating ?? 0) ? "fill-gold text-gold" : "text-sand"}`}
                      />
                    ))}
                  </p>
                )}
                <blockquote className="flex-1 leading-relaxed">« {t.quote} »</blockquote>
                <figcaption className="text-sm">
                  <span className="font-display text-base">{t.author}</span>
                  {t.occasion && <span className="text-text-muted"> — {t.occasion}</span>}
                </figcaption>
              </figure>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
