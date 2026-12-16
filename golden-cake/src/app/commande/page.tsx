import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { CheckoutView } from "@/features/checkout/checkout-view";
import { isSupabaseConfigured } from "@/lib/supabase/env";
import { getAllProducts } from "@/services/catalog";

export const metadata: Metadata = {
  title: "Commande",
  description: "Finalisez votre commande Golden Cake.",
  robots: { index: false },
};

export default async function CheckoutPage() {
  const products = await getAllProducts();
  return (
    <Container className="flex flex-col gap-10 py-12 sm:py-16">
      <Breadcrumbs items={[{ label: "Mon panier", href: "/panier" }, { label: "Commande" }]} />
      <SectionHeading as="h1" eyebrow="Dernière étape" title="Finaliser ma commande" align="left" />
      <CheckoutView products={products} backendEnabled={isSupabaseConfigured} />
    </Container>
  );
}
