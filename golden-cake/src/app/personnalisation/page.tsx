import { Eye, ShieldCheck, Wand2 } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { Container, SectionHeading } from "@/components/ui/layout-primitives";
import { ConfiguratorEntry } from "@/features/configurator/configurator-entry";
import { parseConfiguratorSlugs } from "@/features/configurator/configurator-message";
import { scriptFont } from "@/lib/script-font";
import { getAllProducts } from "@/services/catalog";


export const metadata: Metadata = {
  title: "Personnalisation",
  description:
    "Créez votre cake topper ou votre impression comestible A4 sur mesure, avec un aperçu en direct, puis commandez sur WhatsApp.",
};

const highlights = [
  { icon: Eye, title: "Aperçu en direct", text: "Texte, style, couleur, motif et taille à l'échelle." },
  { icon: Wand2, title: "Tout est possible", text: "Toutes les couleurs et tous les motifs, sur demande." },
  { icon: ShieldCheck, title: "Image protégée", text: "Vérifiée et préparée sur votre appareil, sans envoi à un serveur." },
];

async function ConfiguratorLoader({ searchParams }: { searchParams: PageProps<"/personnalisation">["searchParams"] }) {
  const [all, params] = await Promise.all([getAllProducts(), searchParams]);
  const products = all.filter((p) => p.available);
  const requested = parseConfiguratorSlugs(params, products.map((p) => p.slug));
  const editItemId = typeof params.modifier === "string" ? params.modifier.slice(0, 64) : null;
  return <ConfiguratorEntry products={products} initialSlugs={requested} editItemId={editItemId} />;
}

function ConfiguratorSkeleton() {
  return (
    <div aria-hidden="true" className="flex animate-pulse flex-col gap-14">
      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-16 rounded-2xl bg-sand/40" />
        ))}
      </div>
      <div className="grid gap-14 lg:grid-cols-2">
        <div className="aspect-square rounded-card bg-sand/40" />
        <div className="flex flex-col gap-6">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="h-14 rounded-2xl bg-sand/40" />
          ))}
        </div>
      </div>
    </div>
  );
}

export default function PersonnalisationPage({ searchParams }: PageProps<"/personnalisation">) {
  return (
    <div className={scriptFont.variable}>
      <section className="bg-luxe-gradient py-14 sm:py-16">
        <Container className="flex flex-col gap-10">
          <SectionHeading
            as="h1"
            eyebrow="Configurateur"
            title="Créez votre création sur mesure"
            description="Choisissez un ou plusieurs modèles, personnalisez-les et visualisez le résultat en direct avant de commander."
          />
          <ul className="grid gap-4 sm:grid-cols-3">
            {highlights.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex items-start gap-3 rounded-2xl bg-ivory/80 p-4 backdrop-blur">
                <Icon className="mt-0.5 size-5 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="font-medium">{title}</p>
                  <p className="text-sm text-text-muted">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <Container className="py-12 sm:py-16">
        <Suspense fallback={<ConfiguratorSkeleton />}>
          <ConfiguratorLoader searchParams={searchParams} />
        </Suspense>
      </Container>
    </div>
  );
}
