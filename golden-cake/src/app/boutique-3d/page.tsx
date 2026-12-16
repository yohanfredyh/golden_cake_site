import type { Metadata } from "next";
import { Shop3DExperience } from "@/features/shop-3d/shop-3d-experience";
import { getAllProducts } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Boutique virtuelle 3D",
  description:
    "Entrez dans la boutique virtuelle Golden Cake : promenez-vous en 3D entre nos présentoirs de cake toppers et d'impressions comestibles, et personnalisez vos créations.",
  alternates: { canonical: "/boutique-3d" },
};

export default async function Boutique3DPage() {
  const products = await getAllProducts();
  return <Shop3DExperience products={products} />;
}
