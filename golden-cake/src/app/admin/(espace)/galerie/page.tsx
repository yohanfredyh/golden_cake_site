import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { GalleryItemActions, GalleryUploader } from "@/features/admin/components/content-forms";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { buckets, publicStorageUrl } from "@/lib/supabase/env";

export const metadata: Metadata = { title: "Galerie" };

export default async function GalleryAdminPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("gallery_items")
    .select("id, title, image_path, published")
    .order("sort_order")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`Chargement de la galerie impossible : ${error.message}`);

  return (
    <>
      <AdminPageHeader
        title="Galerie"
        description="Vos réalisations. Tant qu'aucune photo n'est publiée, le site affiche des images d'illustration signalées comme telles."
      />
      <Card>
        <CardBody className="flex flex-col gap-4">
          <h2 className="font-display text-xl">Ajouter une réalisation</h2>
          <GalleryUploader key={data.length} />
        </CardBody>
      </Card>
      {data.length === 0 ? (
        <p className="text-sm text-text-muted">La galerie est vide.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
          {data.map((item) => {
            const url = publicStorageUrl(buckets.gallery, item.image_path);
            return (
              <li key={item.id}>
                <Card className="overflow-hidden">
                  {url && (
                    // eslint-disable-next-line @next/next/no-img-element -- photo du stockage Supabase
                    <img src={url} alt={item.title} className={`aspect-square w-full object-cover ${item.published ? "" : "opacity-50"}`} />
                  )}
                  <CardBody className="flex flex-col gap-2 p-4">
                    <p className="text-sm font-medium">{item.title}</p>
                    <p className="text-xs text-text-muted">{item.published ? "Publiée" : "Masquée"}</p>
                    <GalleryItemActions id={item.id} published={item.published} />
                  </CardBody>
                </Card>
              </li>
            );
          })}
        </ul>
      )}
    </>
  );
}
