import type { Product } from "@/types/catalog";
import { buildProductOptions, type FieldPresetId } from "./fields";

/**
 * CATALOGUE PROVISOIRE
 * ────────────────────
 * Produits d'exemple représentatifs des activités de Golden Cake, en attendant
 * le catalogue réel (base Supabase, Phase 10).
 *
 * Confirmé : toppers en carton / carton pailleté ; impression comestible au format A4.
 * ⚠️ Tous les prix sont PROVISOIRES et affichés comme tels sur le site.
 */

const topperDetails = [
  "Matériau : carton ou carton pailleté",
  "Découpe soignée, finition au choix",
  "Pique de fixation pour gâteau",
  "Décoratif — ne se consomme pas",
];

const printDetails = [
  "Format : feuille A4 (21 × 29,7 cm)",
  "Impression sur support alimentaire comestible",
  "Image fournie par vos soins (photo, logo, illustration)",
  "Rendu final dépendant de la qualité de l'image fournie",
];

type ProductSeed = Omit<Product, "options" | "available" | "photoUrl"> & { fields: FieldPresetId[] };

const productSeeds: ProductSeed[] = [
  {
    id: "ct-prenom-age",
    slug: "topper-prenom-et-age",
    name: "Topper prénom & âge",
    category: "cake-topper",
    occasions: ["anniversaire"],
    shortDescription: "Le prénom et l'âge de la personne fêtée, en carton ou carton pailleté.",
    description:
      "Le grand classique des anniversaires : le prénom et l'âge de la personne fêtée, découpés dans le matériau et la couleur de votre choix pour couronner le gâteau.",
    details: topperDetails,
    basePrice: 8000,
    priceIsProvisional: true,
    image: "bougiesChiffre20",
    featured: true,
    fields: ["prenom", "age"],
  },
  {
    id: "ct-joyeux-anniversaire",
    slug: "topper-joyeux-anniversaire",
    name: "Topper « Joyeux anniversaire »",
    category: "cake-topper",
    occasions: ["anniversaire"],
    shortDescription: "Une inscription festive, personnalisable avec un prénom.",
    description:
      "Une inscription « Joyeux anniversaire » élégante, à compléter si vous le souhaitez par un prénom ou un message court.",
    details: topperDetails,
    basePrice: 6000,
    priceIsProvisional: true,
    image: "gateauRoseBlanc",
    featured: false,
    fields: ["texte-optionnel"],
  },
  {
    id: "ct-monogramme",
    slug: "topper-monogramme-mariage",
    name: "Topper monogramme mariage",
    category: "cake-topper",
    occasions: ["mariage"],
    shortDescription: "Les initiales des mariés dans un médaillon élégant.",
    description:
      "Un médaillon raffiné réunissant les initiales des mariés, idéal pour une pièce montée ou un wedding cake.",
    details: topperDetails,
    basePrice: 15000,
    priceIsProvisional: true,
    image: "topperMonogrammeOr",
    featured: true,
    fields: ["initiales", "date"],
  },
  {
    id: "ct-couple",
    slug: "topper-couple-maries",
    name: "Topper silhouette des mariés",
    category: "cake-topper",
    occasions: ["mariage"],
    shortDescription: "Une silhouette romantique des mariés avec leurs prénoms.",
    description:
      "La silhouette des mariés accompagnée de leurs prénoms et, si vous le souhaitez, de la date du mariage.",
    details: topperDetails,
    basePrice: 18000,
    priceIsProvisional: true,
    image: "topperCoupleMariage",
    featured: false,
    fields: ["noms-maries", "date"],
  },
  {
    id: "ct-bapteme",
    slug: "topper-bapteme",
    name: "Topper baptême",
    category: "cake-topper",
    occasions: ["bapteme"],
    shortDescription: "Un topper tout en douceur pour célébrer l'arrivée de bébé.",
    description:
      "Un topper délicat pour le baptême de bébé, avec son prénom et un motif tendre.",
    details: topperDetails,
    basePrice: 10000,
    priceIsProvisional: true,
    image: "gateauFloralRose",
    featured: true,
    fields: ["prenom"],
  },
  {
    id: "ct-evenement",
    slug: "topper-evenement-entreprise",
    name: "Topper événement & entreprise",
    category: "cake-topper",
    occasions: ["professionnel", "evenement"],
    shortDescription: "Nom d'entreprise, slogan ou message pour vos événements.",
    description:
      "Pour vos lancements, inaugurations, départs ou fêtes d'équipe : un topper avec le texte de votre choix.",
    details: topperDetails,
    basePrice: 12000,
    priceIsProvisional: true,
    image: "gateauFondantPresentoir",
    featured: false,
    fields: ["texte-requis"],
  },
  {
    id: "ic-photo-a4",
    slug: "impression-photo-a4",
    name: "Impression photo A4",
    category: "impression-comestible",
    occasions: ["anniversaire", "evenement", "mariage"],
    shortDescription: "Votre photo préférée imprimée sur feuille comestible A4.",
    description:
      "Transformez un souvenir en décor gourmand : votre photo est imprimée sur une feuille comestible au format A4, à déposer sur le gâteau.",
    details: printDetails,
    basePrice: 7000,
    priceIsProvisional: true,
    image: "gateauInscriptionAnniversaire",
    featured: true,
    fields: ["format-impression", "texte-impression"],
  },
  {
    id: "ic-logo-entreprise",
    slug: "impression-logo-entreprise",
    name: "Impression logo d'entreprise",
    category: "impression-comestible",
    occasions: ["professionnel", "evenement"],
    shortDescription: "Votre logo ou visuel de marque imprimé pour vos événements.",
    description:
      "Mettez votre marque à l'honneur lors de vos événements professionnels grâce à l'impression de votre logo sur feuille comestible A4.",
    details: printDetails,
    basePrice: 9000,
    priceIsProvisional: true,
    image: "gateauDeuxEtagesCouleurs",
    featured: true,
    fields: ["format-impression", "texte-impression"],
  },
  {
    id: "ic-illustration",
    slug: "impression-illustration-personnalisee",
    name: "Impression illustration personnalisée",
    category: "impression-comestible",
    occasions: ["anniversaire", "bapteme"],
    shortDescription: "L'illustration de votre choix imprimée sur support alimentaire.",
    description:
      "Un dessin, un personnage ou une illustration que vous nous fournissez, imprimé sur feuille comestible A4.",
    details: [...printDetails, "Vous devez disposer des droits d'utilisation de l'image fournie"],
    basePrice: 7500,
    priceIsProvisional: true,
    image: "gateauPastelParts",
    featured: false,
    fields: ["format-impression", "texte-impression"],
  },
];

export const provisionalProducts: Product[] = productSeeds.map(({ fields, ...product }) => ({
  ...product,
  options: buildProductOptions(product.category, fields),
  available: true,
  photoUrl: null,
}));

/** Données de départ pour remplir la base (voir supabase/seed.sql). */
export { productSeeds };
