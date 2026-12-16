import type { IllustrationKey } from "@/lib/illustrations";

export type ProductCategory = "cake-topper" | "impression-comestible";

export type Occasion = "anniversaire" | "mariage" | "bapteme" | "evenement" | "professionnel";

/* ─── Options de personnalisation ─────────────────────────────── */

type OptionBase = {
  id: string;
  label: string;
  hint?: string;
  required: boolean;
};

export type TextOption = OptionBase & {
  kind: "text";
  placeholder?: string;
  maxLength: number;
};

export type NumberOption = OptionBase & {
  kind: "number";
  min: number;
  max: number;
  placeholder?: string;
};

export type Choice = {
  value: string;
  label: string;
  /** Supplément en FCFA (0 si aucun). */
  priceDelta: number;
  /** Couleur d'aperçu (pastille), pour les options de couleur. */
  swatch?: string;
};

export type ChoiceOption = OptionBase & {
  kind: "choice";
  display: "buttons" | "swatches";
  choices: Choice[];
  defaultValue: string;
  /** Vrai si les choix/suppléments doivent encore être confirmés par Golden Cake. */
  provisional?: boolean;
};

export type ProductOption = TextOption | NumberOption | ChoiceOption;

/** Valeurs choisies par le client, indexées par id d'option. */
export type OptionSelections = Record<string, string>;

/* ─── Produit ─────────────────────────────────────────────────── */

export type Product = {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  occasions: Occasion[];
  shortDescription: string;
  description: string;
  /** Caractéristiques affichées sous forme de liste. */
  details: string[];
  /** Prix de base en FCFA (entier). */
  basePrice: number;
  /** Vrai tant que le prix n'a pas été confirmé par Golden Cake. */
  priceIsProvisional: boolean;
  /** Illustration provisoire (utilisée tant qu'aucune photo réelle n'est déposée). */
  image: IllustrationKey;
  /** Photo réelle déposée depuis l'administration (URL publique), sinon null. */
  photoUrl: string | null;
  featured: boolean;
  /** Faux si le produit est momentanément indisponible (commande impossible). */
  available: boolean;
  options: ProductOption[];
};

export type Testimonial = {
  id: string;
  author: string;
  occasion?: string;
  quote: string;
  rating?: 1 | 2 | 3 | 4 | 5;
};
