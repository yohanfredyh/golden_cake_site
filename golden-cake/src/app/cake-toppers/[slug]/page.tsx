import { productMetadata, ProductRoute, productStaticParams } from "@/features/catalog/product-route";

export function generateStaticParams() {
  return productStaticParams("cake-topper");
}

export function generateMetadata({ params }: PageProps<"/cake-toppers/[slug]">) {
  return productMetadata("cake-topper", params);
}

export default function CakeTopperPage({ params }: PageProps<"/cake-toppers/[slug]">) {
  return <ProductRoute category="cake-topper" params={params} />;
}
