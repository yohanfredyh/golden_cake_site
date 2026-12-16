import type { StaticImageData } from "next/image";
import bougiesChiffre20 from "../../public/images/illustrations/bougies-chiffre-20.jpg";
import cupcakesPastel from "../../public/images/illustrations/cupcakes-pastel.jpg";
import figurinesMaries from "../../public/images/illustrations/figurines-maries.jpg";
import gateauDeuxEtagesCouleurs from "../../public/images/illustrations/gateau-deux-etages-couleurs.jpg";
import gateauFloralRose from "../../public/images/illustrations/gateau-floral-rose.jpg";
import gateauFondantPresentoir from "../../public/images/illustrations/gateau-fondant-presentoir.jpg";
import gateauInscriptionAnniversaire from "../../public/images/illustrations/gateau-inscription-anniversaire.jpg";
import gateauPastelParts from "../../public/images/illustrations/gateau-pastel-parts.jpg";
import gateauRoseBlanc from "../../public/images/illustrations/gateau-rose-blanc.jpg";
import gateauVioletPlateauOr from "../../public/images/illustrations/gateau-violet-plateau-or.jpg";
import mariageRosesRoses from "../../public/images/illustrations/mariage-roses-roses.jpg";
import topperCoupleMariage from "../../public/images/illustrations/topper-couple-mariage.jpg";
import topperMonogrammeOr from "../../public/images/illustrations/topper-monogramme-or.jpg";

/**
 * IMAGES D'ILLUSTRATION PROVISOIRES
 * ─────────────────────────────────
 * Photos libres de droits (licence Unsplash : https://unsplash.com/license).
 * Ce ne sont PAS des réalisations Golden Cake : elles sont affichées avec la
 * mention « Image d'illustration » et seront remplacées par les vraies photos.
 */

export type Illustration = {
  src: StaticImageData;
  alt: string;
  credit: { author: string; url: string };
  /** Vrai tant que l'image n'est pas une vraie création Golden Cake. */
  provisional: true;
};

function unsplash(
  src: StaticImageData,
  alt: string,
  author: string,
  url: string,
): Illustration {
  return { src, alt, credit: { author, url }, provisional: true };
}

export const illustrations = {
  topperCoupleMariage: unsplash(
    topperCoupleMariage,
    "Gâteau de mariage rose poudré surmonté d'un topper de jeunes mariés et de fleurs blanches",
    "Fotógrafo Samuel Cruz",
    "https://unsplash.com/photos/wedding-cake-with-dancing-couple-topper-and-white-flowers-FsPz-BVy4-Y",
  ),
  topperMonogrammeOr: unsplash(
    topperMonogrammeOr,
    "Gâteau blanc à volants orné d'un topper monogramme doré et de fleurs fraîches",
    "Rodrigo Rodrigues | WOLF Λ R T",
    "https://unsplash.com/photos/white-wedding-cake-with-floral-topper-LU9zHub0YJs",
  ),
  figurinesMaries: unsplash(
    figurinesMaries,
    "Gâteau de mariage décoré de figurines de mariés et de fleurs",
    "Rodrigo Rodrigues | WOLF Λ R T",
    "https://unsplash.com/photos/wedding-cake-with-bride-and-groom-figurines-and-flowers-fHnJShoUxO4",
  ),
  gateauPastelParts: unsplash(
    gateauPastelParts,
    "Gâteau aux couleurs pastel découpé en parts",
    "roam in color",
    "https://unsplash.com/photos/a-pastel-colored-cake-cut-into-eight-slices-wP7mvol0tKg",
  ),
  gateauRoseBlanc: unsplash(
    gateauRoseBlanc,
    "Gâteau rose à coulis et vermicelles, surmonté d'un cornet décoratif",
    "Katie Rosario",
    "https://unsplash.com/photos/pink-and-white-cake-on-white-ceramic-plate-QNyRp21hb5I",
  ),
  bougiesChiffre20: unsplash(
    bougiesChiffre20,
    "Bougies roses pailletées formant le chiffre 20 sur un gâteau d'anniversaire",
    "Alexander Mass",
    "https://unsplash.com/photos/two-pink-glitter-candles-spelling-out-the-number-20-G5R8ySA96zc",
  ),
  gateauFondantPresentoir: unsplash(
    gateauFondantPresentoir,
    "Gâteau en pâte à sucre présenté sur un présentoir",
    "Deva Williamson",
    "https://unsplash.com/photos/fondant-cake-with-stand-ntfGWVbBiO0",
  ),
  mariageRosesRoses: unsplash(
    mariageRosesRoses,
    "Gâteau de mariage blanc décoré de roses roses et de verdure",
    "Godz1",
    "https://unsplash.com/photos/a-white-wedding-cake-with-pink-roses-and-greenery-dCEikUK7vhM",
  ),
  gateauFloralRose: unsplash(
    gateauFloralRose,
    "Gâteau blanc et rose orné de fleurs",
    "David Holifield",
    "https://unsplash.com/photos/pink-and-white-floral-cake-g5bgYkKa8y0",
  ),
  gateauVioletPlateauOr: unsplash(
    gateauVioletPlateauOr,
    "Gâteau mauve et rose présenté sur un plateau doré",
    "Jodi Pender",
    "https://unsplash.com/photos/a-purple-and-pink-cake-on-a-gold-plate-54P2t0sEVKc",
  ),
  cupcakesPastel: unsplash(
    cupcakesPastel,
    "Cupcakes au glaçage pastel et vermicelles colorés",
    "the frosted cake studio",
    "https://unsplash.com/photos/cupcakes-with-pastel-frosting-and-colorful-sprinkles-KZJz7pBAKDU",
  ),
  gateauInscriptionAnniversaire: unsplash(
    gateauInscriptionAnniversaire,
    "Gâteau au chocolat avec roses en crème et inscription « Happy Birthday »",
    "Stephen Wheeler",
    "https://unsplash.com/photos/chocolate-birthday-cake-with-icing-roses-LRIQuZyxKRM",
  ),
  gateauDeuxEtagesCouleurs: unsplash(
    gateauDeuxEtagesCouleurs,
    "Gâteau coloré à deux étages sur un présentoir blanc",
    "Deva Williamson",
    "https://unsplash.com/photos/multicolored-2-tier-cake-on-white-stand-Dd8_frJOHco",
  ),
} satisfies Record<string, Illustration>;

export type IllustrationKey = keyof typeof illustrations;
