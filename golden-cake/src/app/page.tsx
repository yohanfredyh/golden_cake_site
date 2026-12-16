import type { Metadata } from "next";
import { BrandIntroSection } from "@/features/home/brand-intro-section";
import { ContactCtaSection } from "@/features/home/contact-cta-section";
import { FeaturedProductsSection } from "@/features/home/featured-products-section";
import { GalleryPreviewSection } from "@/features/home/gallery-preview-section";
import { HeroSection } from "@/features/home/hero-section";
import { OccasionsSection } from "@/features/home/occasions-section";
import { ProcessSection } from "@/features/home/process-section";
import { ServicesSection } from "@/features/home/services-section";
import { Shop3DTeaserSection } from "@/features/home/shop-3d-teaser-section";
import { TestimonialsSection } from "@/features/home/testimonials-section";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: {
    title: `${siteConfig.name} — Cake toppers & impression comestible au Sénégal`,
    description: siteConfig.description,
    url: "/",
  },
};

export default function HomePage() {
  return (
    <>
      <HeroSection />
      <OccasionsSection />
      <BrandIntroSection />
      <ServicesSection />
      <FeaturedProductsSection />
      <ProcessSection />
      <Shop3DTeaserSection />
      <GalleryPreviewSection />
      <TestimonialsSection />
      <ContactCtaSection />
    </>
  );
}
