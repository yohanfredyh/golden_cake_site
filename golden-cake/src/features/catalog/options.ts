import { brandColors } from "@/styles/tokens";
import type { ChoiceOption, NumberOption, TextOption } from "@/types/catalog";

/**
 * Options de personnalisation réutilisables.
 *
 * Confirmé par Golden Cake :
 *  - Matériaux des toppers : carton, carton pailleté.
 *  - Dimensions : petit, moyen, grand, très grand (largeur ci-dessous).
 *  - Toutes les couleurs et tous les motifs sont réalisables.
 *  - Format de l'impression comestible : A4.
 *
 * ⚠️ Les prix et suppléments sont des valeurs de départ, modifiables depuis
 * l'administration (Phase 10). Tant qu'ils ne sont pas validés, les produits
 * gardent `priceIsProvisional: true` et le site affiche « prix provisoire ».
 */

export const topperMaterialOption: ChoiceOption = {
  id: "materiau",
  label: "Matériau",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "carton",
  choices: [
    { value: "carton", label: "Carton", priceDelta: 0 },
    { value: "carton-paillete", label: "Carton pailleté", priceDelta: 1000 },
  ],
};

export const topperSizeOption: ChoiceOption = {
  id: "dimension",
  label: "Dimension",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "moyen",
  hint: "Largeur du topper. Petit : gâteau de 15 à 18 cm de diamètre · Moyen : 20 à 24 cm · Grand : 25 à 30 cm · Très grand : pièce montée ou gâteau de plus de 30 cm.",
  choices: [
    { value: "petit", label: "Petit · 12 cm", priceDelta: 0 },
    { value: "moyen", label: "Moyen · 15 cm", priceDelta: 1500 },
    { value: "grand", label: "Grand · 20 cm", priceDelta: 3000 },
    { value: "tres-grand", label: "Très grand · 25 cm", priceDelta: 5000 },
  ],
};

export const topperColorOption: ChoiceOption = {
  id: "couleur",
  label: "Couleur",
  kind: "choice",
  display: "swatches",
  required: true,
  defaultValue: "dore",
  hint: "Toutes les couleurs sont possibles : choisissez « Autre couleur » et précisez-la dans le champ « Précisions couleur / motif ».",
  choices: [
    { value: "dore", label: "Doré", priceDelta: 0, swatch: brandColors.champagneGold },
    { value: "or-rose", label: "Or rose", priceDelta: 0, swatch: "#D4A08E" },
    { value: "argente", label: "Argenté", priceDelta: 0, swatch: "#C9C9CB" },
    { value: "blanc", label: "Blanc", priceDelta: 0, swatch: brandColors.ivoryWhite },
    { value: "noir", label: "Noir", priceDelta: 0, swatch: "#231C1B" },
    { value: "rose", label: "Rose poudré", priceDelta: 0, swatch: brandColors.primaryPink },
    { value: "fuchsia", label: "Fuchsia", priceDelta: 0, swatch: "#C2185B" },
    { value: "rouge", label: "Rouge", priceDelta: 0, swatch: "#B71C1C" },
    { value: "bordeaux", label: "Bordeaux", priceDelta: 0, swatch: "#6D1A2A" },
    { value: "orange", label: "Orange", priceDelta: 0, swatch: "#E67E22" },
    { value: "jaune", label: "Jaune", priceDelta: 0, swatch: "#F2C94C" },
    { value: "vert", label: "Vert", priceDelta: 0, swatch: "#2E7D32" },
    { value: "menthe", label: "Vert menthe", priceDelta: 0, swatch: "#A8DCC5" },
    { value: "bleu-ciel", label: "Bleu ciel", priceDelta: 0, swatch: "#9CC9EA" },
    { value: "bleu-roi", label: "Bleu roi", priceDelta: 0, swatch: "#1F4E9C" },
    { value: "violet", label: "Violet", priceDelta: 0, swatch: "#6A3D9A" },
    { value: "lilas", label: "Lilas", priceDelta: 0, swatch: "#C8A2C8" },
    { value: "chocolat", label: "Chocolat", priceDelta: 0, swatch: brandColors.chocolateBrown },
    {
      value: "multicolore",
      label: "Multicolore",
      priceDelta: 0,
      swatch: "conic-gradient(#B71C1C, #F2C94C, #2E7D32, #1F4E9C, #6A3D9A, #B71C1C)",
    },
    {
      value: "autre",
      label: "Autre couleur",
      priceDelta: 0,
      swatch: "repeating-linear-gradient(45deg, #FFFEFA 0 4px, #E8D9C5 4px 8px)",
    },
  ],
};

export const topperPatternOption: ChoiceOption = {
  id: "motif",
  label: "Motif",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "uni",
  hint: "Tous les motifs sont possibles : choisissez « Autre motif » et décrivez-le ci-dessous.",
  choices: [
    { value: "uni", label: "Uni (texte seul)", priceDelta: 0 },
    { value: "coeurs", label: "Cœurs", priceDelta: 500 },
    { value: "etoiles", label: "Étoiles", priceDelta: 500 },
    { value: "fleurs", label: "Fleurs", priceDelta: 500 },
    { value: "papillons", label: "Papillons", priceDelta: 500 },
    { value: "couronne", label: "Couronne", priceDelta: 500 },
    { value: "ballons", label: "Ballons", priceDelta: 500 },
    { value: "autre", label: "Autre motif", priceDelta: 1000 },
  ],
};

export const colorPatternDetailsOption: TextOption = {
  id: "precisions",
  label: "Précisions couleur / motif",
  kind: "text",
  required: false,
  maxLength: 120,
  placeholder: "Ex. bleu turquoise, motif licorne, thème Reine des neiges…",
};

export const firstNameOption: TextOption = {
  id: "prenom",
  label: "Prénom(s)",
  kind: "text",
  required: true,
  maxLength: 30,
  placeholder: "Ex. Aïcha",
};

export const coupleNamesOption: TextOption = {
  id: "prenoms",
  label: "Prénoms des mariés",
  kind: "text",
  required: true,
  maxLength: 40,
  placeholder: "Ex. Awa & Moussa",
};

export const initialsOption: TextOption = {
  id: "initiales",
  label: "Initiales",
  kind: "text",
  required: true,
  maxLength: 5,
  placeholder: "Ex. A & M",
};

export const ageOption: NumberOption = {
  id: "age",
  label: "Âge",
  kind: "number",
  required: false,
  min: 1,
  max: 120,
  placeholder: "Ex. 30",
};

export const dateOption: TextOption = {
  id: "date",
  label: "Date à inscrire",
  kind: "text",
  required: false,
  maxLength: 20,
  placeholder: "Ex. 14.02.2027",
};

export const customTextOption: TextOption = {
  id: "texte",
  label: "Texte personnalisé",
  kind: "text",
  required: false,
  maxLength: 60,
  placeholder: "Ex. Joyeux anniversaire",
};

export const ediblePrintFormatOption: ChoiceOption = {
  id: "format",
  label: "Format",
  kind: "choice",
  display: "buttons",
  required: true,
  defaultValue: "a4",
  choices: [{ value: "a4", label: "A4 (21 × 29,7 cm)", priceDelta: 0 }],
};

export const printTextOption: TextOption = {
  id: "texte",
  label: "Texte à ajouter sur l'impression",
  kind: "text",
  required: false,
  maxLength: 80,
  placeholder: "Ex. Joyeux anniversaire Fatou !",
};

/** Options communes à tous les toppers. */
export const topperBaseOptions = [
  topperMaterialOption,
  topperSizeOption,
  topperColorOption,
  topperPatternOption,
  colorPatternDetailsOption,
];
