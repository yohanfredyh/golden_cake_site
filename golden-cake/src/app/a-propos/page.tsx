import type { Metadata } from "next";
import { ComingSoon } from "@/components/layout/coming-soon";

export const metadata: Metadata = {
  title: "À propos",
  description: "L'histoire et les engagements de Golden Cake.",
};

export default function Page() {
  return <ComingSoon title="À propos" description="L'histoire et les engagements de Golden Cake." note="le texte de présentation de Golden Cake est en cours de rédaction." />;
}
