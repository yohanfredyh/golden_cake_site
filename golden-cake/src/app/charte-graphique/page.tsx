import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Badge } from "@/components/ui/badge";
import { Button, ButtonLink } from "@/components/ui/button";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { Container, GoldDivider, SectionHeading } from "@/components/ui/layout-primitives";
import { formatXOF } from "@/lib/format";
import { brandColors, cssColorVariables, shop3DColors } from "@/styles/tokens";

/**
 * Page interne de référence de la charte graphique.
 * Accessible uniquement en développement (404 en production), non indexée.
 */
export const metadata: Metadata = {
  title: "Charte graphique (interne)",
  robots: { index: false, follow: false },
};

const colorLabels: Record<keyof typeof brandColors, string> = {
  primaryPink: "Primary Pink",
  vanillaCream: "Vanilla Cream",
  champagneGold: "Champagne Gold",
  chocolateBrown: "Chocolate Brown",
  ivoryWhite: "Ivory White",
  champagneRose: "Champagne Rose",
  sandBeige: "Sand Beige",
  deepGold: "Deep Gold",
  nudePink: "Nude Pink",
  warmGray: "Warm Gray",
};

const shopLabels: Record<keyof typeof shop3DColors, string> = {
  walls: "Murs",
  floor: "Sol",
  counters: "Comptoirs",
  displays: "Présentoirs",
  decorations: "Décorations",
  signage: "Enseignes",
  metal: "Détails métalliques",
};

function Swatch({ name, hex, token }: { name: string; hex: string; token?: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-sand bg-ivory">
      <div className="h-20 border-b border-sand" style={{ backgroundColor: hex }} />
      <div className="p-3 text-xs">
        <p className="font-medium">{name}</p>
        <p className="text-text-muted">{hex}</p>
        {token && <p className="mt-1 font-mono text-[0.65rem] text-text-muted">{token}</p>}
      </div>
    </div>
  );
}

export default function StyleguidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  const keys = Object.keys(brandColors) as (keyof typeof brandColors)[];

  return (
    <Container className="flex flex-col gap-20 py-16">
      <SectionHeading
        as="h1"
        eyebrow="Interne — développement uniquement"
        title="Charte graphique Golden Cake"
        description="Référence visuelle des couleurs, typographies et composants. Cette page n'est pas accessible en production."
      />

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl">Couleurs principales</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {keys.slice(0, 5).map((k) => (
            <Swatch key={k} name={colorLabels[k]} hex={brandColors[k]} token={cssColorVariables[k]} />
          ))}
        </div>
        <h2 className="text-2xl">Couleurs secondaires</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {keys.slice(5).map((k) => (
            <Swatch key={k} name={colorLabels[k]} hex={brandColors[k]} token={cssColorVariables[k]} />
          ))}
        </div>
        <h2 className="text-2xl">Boutique virtuelle 3D</h2>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {(Object.keys(shop3DColors) as (keyof typeof shop3DColors)[]).map((k) => (
            <Swatch key={k} name={shopLabels[k]} hex={shop3DColors[k]} />
          ))}
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="text-2xl">Typographies</h2>
        <GoldDivider className="justify-start" />
        <p className="font-display text-5xl">Playfair Display — Titres</p>
        <p className="font-display text-3xl italic">L&apos;élégance gourmande</p>
        <p className="text-lg">Poppins — Textes, menus et boutons. Prix : {formatXOF(25000)}</p>
        <p className="text-text-muted">Texte secondaire (chocolat atténué, contraste AA).</p>
      </section>

      <section className="flex flex-col gap-6">
        <h2 className="text-2xl">Boutons</h2>
        <div className="flex flex-wrap items-center gap-3">
          <Button>Principal</Button>
          <Button variant="secondary">Secondaire</Button>
          <Button variant="dark">Sombre</Button>
          <Button variant="ghost">Discret</Button>
          <Button disabled>Désactivé</Button>
          <ButtonLink href="/" size="sm">
            Lien bouton
          </ButtonLink>
        </div>
        <div className="flex flex-wrap gap-2">
          <Badge>Anniversaire</Badge>
          <Badge variant="gold">Premium</Badge>
          <Badge variant="outline">Mariage</Badge>
          <Badge variant="dark">Nouveau</Badge>
        </div>
      </section>

      <section className="grid gap-6 md:grid-cols-2">
        <Card interactive>
          <CardBody className="flex flex-col gap-3">
            <Badge variant="gold" className="w-fit">
              Exemple
            </Badge>
            <h3 className="text-xl">Carte de contenu</h3>
            <p className="text-sm text-text-muted">
              Fond Ivory White, bordure Sand Beige, ombre douce. Survolez pour voir l&apos;effet.
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody className="flex flex-col gap-4">
            <Field label="Prénom" hint="Tel qu'il apparaîtra sur le topper" required>
              {(p) => <Input placeholder="Aïcha" {...p} />}
            </Field>
            <Field label="Occasion" error="Exemple de message d'erreur">
              {(p) => (
                <Select defaultValue="" {...p}>
                  <option value="" disabled>
                    Choisir…
                  </option>
                  <option>Anniversaire</option>
                  <option>Mariage</option>
                </Select>
              )}
            </Field>
            <Field label="Message">{(p) => <Textarea {...p} />}</Field>
          </CardBody>
        </Card>
      </section>
    </Container>
  );
}
