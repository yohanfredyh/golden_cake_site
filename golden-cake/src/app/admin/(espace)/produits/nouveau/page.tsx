import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/features/admin/auth";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { ProductForm } from "@/features/admin/components/product-form";

export const metadata: Metadata = { title: "Nouveau produit" };

export default async function NewProductPage() {
  await requireAdmin();
  return (
    <>
      <Link href="/admin/produits" className="text-sm underline underline-offset-4">← Tous les produits</Link>
      <AdminPageHeader
        title="Nouveau produit"
        description="Le produit reste masqué tant que « Publié sur le site » n'est pas coché."
      />
      <ProductForm product={null} />
    </>
  );
}
