import type { Metadata } from "next";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { CartView } from "@/features/cart/cart-view";
import { scriptFont } from "@/lib/script-font";
import { getAllProducts } from "@/services/catalog";


export const metadata: Metadata = {
  title: "Mon panier",
  description: "Retrouvez les créations que vous avez choisies et passez votre commande.",
  robots: { index: false },
};

export default async function CartPage() {
  const products = await getAllProducts();
  return (
    <div className={scriptFont.variable}>
      <Container className="flex flex-col gap-10 py-12 sm:py-16">
        <SectionHeading as="h1" eyebrow="Commande" title="Mon panier" align="left" />
        <CartView products={products} />
      </Container>
    </div>
  );
}
