import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = {
  title: "Galerie",
  description: "Un aperçu de nos réalisations pour vous inspirer.",
};

export default function Page() {
  return <ComingSoon title="Galerie" description="Un aperçu de nos réalisations pour vous inspirer." note="les photos de nos vraies réalisations seront ajoutées depuis l'espace d'administration." />;
}
