import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { DeleteTestimonialButton, TestimonialForm } from "@/features/admin/components/content-forms";
import { AdminPageHeader } from "@/features/admin/components/page-header";

export const metadata: Metadata = { title: "Témoignages" };

export default async function TestimonialsAdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("testimonials")
    .select("id, author, occasion, quote, rating, published, sort_order")
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Chargement des témoignages impossible : ${error.message}`);

  return (
    <>
      <AdminPageHeader
        title="Témoignages"
        description="Seuls les témoignages publiés apparaissent sur l'accueil. Publiez uniquement de vrais avis, avec l'accord des clients."
      />
      <Card>
        <CardBody className="flex flex-col gap-4">
          <h2 className="font-display text-xl">Ajouter un témoignage</h2>
          <TestimonialForm key={data.length} testimonial={null} />
        </CardBody>
      </Card>
      {data.length === 0 ? (
        <p className="text-sm text-text-muted">Aucun témoignage pour l&apos;instant : la section reste masquée sur le site.</p>
      ) : (
        <ul className="flex flex-col gap-3">
          {data.map((t) => (
            <li key={t.id}>
              <Card>
                <details className="group">
                  <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 p-5">
                    <span className="font-medium">{t.author}</span>
                    {t.occasion && <span className="text-sm text-text-muted">{t.occasion}</span>}
                    <span className={t.published ? "text-xs text-emerald-800" : "text-xs text-text-muted"}>
                      {t.published ? "Publié" : "Masqué"}
                    </span>
                    <span className="w-full text-sm text-text-muted line-clamp-2 group-open:hidden">« {t.quote} »</span>
                    <span className="ml-auto text-xs underline underline-offset-4 group-open:hidden">Modifier</span>
                  </summary>
                  <div className="flex flex-col gap-3 border-t border-sand p-5">
                    <TestimonialForm testimonial={t} />
                    <div className="self-end">
                      <DeleteTestimonialButton id={t.id} />
                    </div>
                  </div>
                </details>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
