import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/features/admin/auth";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { DeleteProductButton } from "@/features/admin/components/product-actions";
import { ProductForm } from "@/features/admin/components/product-form";
import { buckets, publicStorageUrl } from "@/lib/supabase/env";

/** Page privée, toujours rendue à la demande (pas de pré-rendu). */
export const instant = false;

export const metadata: Metadata = { title: "Modifier un produit" };

export default async function EditProductPage({ params, searchParams }: PageProps<"/admin/produits/[id]">) {
  const [{ id }, { cree }] = await Promise.all([params, searchParams]);
  if (!/^[A-Za-z0-9-]{1,64}$/.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const { data: product, error } = await supabase.from("products").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(`Chargement du produit impossible : ${error.message}`);
  if (!product || (product.category !== "cake-topper" && product.category !== "impression-comestible")) notFound();

  const route = product.category === "cake-topper" ? "cake-toppers" : "impression-comestible";
  return (
    <>
      <Link href="/admin/produits" className="text-sm underline underline-offset-4">← Tous les produits</Link>
      <AdminPageHeader
        title={product.name}
        description={
          product.published ? (
            <Link href={`/${route}/${product.slug}`} className="underline underline-offset-4" target="_blank">
              Voir la page publique
            </Link>
          ) : (
            "Produit masqué sur le site."
          )
        }
        actions={<DeleteProductButton id={product.id} name={product.name} />}
      />
      <ProductForm
        product={{
          ...product,
          category: product.category,
          photo_url: publicStorageUrl(buckets.productImages, product.photo_path),
        }}
        created={cree === "1"}
      />
    </>
  );
}
