import type { Metadata } from "next";
import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { ProductFlagToggle } from "@/features/admin/components/product-actions";
import { AdminPageHeader, Notice } from "@/features/admin/components/page-header";
import { categoryLabels } from "@/features/catalog/constants";
import { formatXOF } from "@/lib/format";
import type { ProductCategory } from "@/types/catalog";

export const metadata: Metadata = { title: "Produits" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/produits">) {
  const { supabase } = await requireAdmin();
  const { supprime } = await searchParams;
  const { data, error } = await supabase
    .from("products")
    .select("id, name, slug, category, base_price, price_is_provisional, published, available, featured, sort_order")
    .order("sort_order")
    .order("name");

  return (
    <>
      <AdminPageHeader
        title="Produits"
        description="Les modifications sont visibles immédiatement sur le site, dans le catalogue et dans la boutique 3D."
        actions={<ButtonLink href="/admin/produits/nouveau">Nouveau produit</ButtonLink>}
      />
      {supprime && <Notice tone="success">Produit supprimé.</Notice>}
      <Card className="overflow-hidden">
        {error ? (
          <p className="p-6 text-sm text-red-800">Chargement impossible : {error.message}</p>
        ) : data.length === 0 ? (
          <p className="p-6 text-sm text-text-muted">Aucun produit. Créez le premier avec « Nouveau produit ».</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[680px] text-left text-sm">
              <thead className="border-b border-sand bg-rose/40 text-xs uppercase tracking-wide text-text-muted">
                <tr>
                  <th className="px-4 py-3 font-medium">Produit</th>
                  <th className="px-4 py-3 font-medium">Catégorie</th>
                  <th className="px-4 py-3 font-medium">Prix de base</th>
                  <th className="px-4 py-3 text-center font-medium">Publié</th>
                  <th className="px-4 py-3 text-center font-medium">Disponible</th>
                  <th className="px-4 py-3 text-center font-medium">En avant</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {data.map((p) => (
                  <tr key={p.id} className="hover:bg-rose/20">
                    <td className="px-4 py-3">
                      <Link href={`/admin/produits/${p.id}`} className="font-medium underline underline-offset-4">
                        {p.name}
                      </Link>
                      <span className="block text-xs text-text-muted">/{p.slug}</span>
                    </td>
                    <td className="px-4 py-3">{categoryLabels[p.category as ProductCategory] ?? p.category}</td>
                    <td className="px-4 py-3">
                      {formatXOF(p.base_price)}
                      {p.price_is_provisional && <span className="block text-xs text-text-muted">provisoire</span>}
                    </td>
                    <td className="px-4 py-3 text-center">
                      <ProductFlagToggle id={p.id} flag="published" value={p.published} label={`${p.name} : publié`} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <ProductFlagToggle id={p.id} flag="available" value={p.available} label={`${p.name} : disponible`} />
                    </td>
                    <td className="px-4 py-3 text-center">
                      <ProductFlagToggle id={p.id} flag="featured" value={p.featured} label={`${p.name} : mis en avant`} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
