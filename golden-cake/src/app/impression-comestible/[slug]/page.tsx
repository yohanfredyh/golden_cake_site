import { productMetadata, ProductRoute, productStaticParams } from "@/features/catalog/product-route";

export function generateStaticParams() {
  return productStaticParams("impression-comestible");
}

export function generateMetadata({ params }: PageProps<"/impression-comestible/[slug]">) {
  return productMetadata("impression-comestible", params);
}

export default function EdiblePrintProductPage({ params }: PageProps<"/impression-comestible/[slug]">) {
  return <ProductRoute category="impression-comestible" params={params} />;
}
