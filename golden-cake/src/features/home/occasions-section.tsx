import { Baby, Briefcase, Cake, Heart, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { Container } from "@/components/ui/layout-primitives";
import type { Occasion } from "@/types/catalog";

const occasions: { id: Occasion; label: string; icon: LucideIcon }[] = [
  { id: "anniversaire", label: "Anniversaires", icon: Cake },
  { id: "mariage", label: "Mariages", icon: Heart },
  { id: "bapteme", label: "Baptêmes", icon: Baby },
  { id: "professionnel", label: "Événements pro", icon: Briefcase },
];

export function OccasionsSection() {
  return (
    <section aria-label="Créations par occasion" className="border-y border-sand bg-cream py-10">
      <Container>
        <ul className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {occasions.map(({ id, label, icon: Icon }) => (
            <li key={id}>
              <Link
                href={`/cake-toppers?occasion=${id}`}
                className="group flex items-center justify-center gap-3 rounded-full border border-transparent px-4 py-3 transition-colors duration-300 hover:border-sand hover:bg-ivory"
              >
                <Icon className="size-5 text-chocolate/80" strokeWidth={1.5} aria-hidden="true" />
                <span className="font-display text-lg italic">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
