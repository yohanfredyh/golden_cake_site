import type { Product, ProductCategory } from "@/types/catalog";
import type { Vec3, ZoneId } from "./zones";

/**
 * Emplacements des présentoirs dans la boutique.
 * Les produits du catalogue sont répartis automatiquement sur les emplacements
 * de leur espace : un produit ajouté depuis l'administration apparaît en 3D
 * sans modification du code (dans la limite des emplacements disponibles ;
 * les autres restent accessibles via le catalogue 2D).
 */

export type Slot = {
  id: string;
  zone: ZoneId;
  /** Position au sol du présentoir. */
  position: Vec3;
  /** Rotation Y : le présentoir fait face à l'allée. */
  rotationY: number;
  /** Cadre mural A4 associé (espace Impression). */
  wallFrame?: { position: Vec3; rotationY: number };
};

const FACE_RIGHT = Math.PI / 2; // regarde vers +x
const FACE_LEFT = -Math.PI / 2; // regarde vers -x

/** Une rangée unique le long du mur gauche : aucun topper n'en masque un autre. */
const TOPPER_ROW_X = -6.5;
const TOPPER_ROW_Z = [-2.75, -4.05, -5.35, -6.65, -7.95, -9.25];

export const topperSlots: Slot[] = TOPPER_ROW_Z.map((z, i) => ({
  id: `t${i + 1}`,
  zone: "cake-toppers",
  position: [TOPPER_ROW_X, 0, z],
  rotationY: FACE_RIGHT,
}));

export const printSlots: Slot[] = [
  {
    id: "p1",
    zone: "impression",
    position: [6.2, 0, -3.3],
    rotationY: FACE_LEFT,
    wallFrame: { position: [7.83, 2.35, -3.3], rotationY: FACE_LEFT },
  },
  {
    id: "p2",
    zone: "impression",
    position: [6.2, 0, -6.0],
    rotationY: FACE_LEFT,
    wallFrame: { position: [7.83, 2.35, -6.0], rotationY: FACE_LEFT },
  },
  {
    id: "p3",
    zone: "impression",
    position: [6.2, 0, -8.7],
    rotationY: FACE_LEFT,
    wallFrame: { position: [7.83, 2.35, -8.7], rotationY: FACE_LEFT },
  },
];

const slotsByCategory: Record<ProductCategory, Slot[]> = {
  "cake-topper": topperSlots,
  "impression-comestible": printSlots,
};

export type Placement = { product: Product; slot: Slot };

/** Répartit les produits (mis en avant d'abord) sur les emplacements de leur espace. */
export function assignProductsToSlots(products: Product[]): Placement[] {
  const placements: Placement[] = [];
  for (const [category, slots] of Object.entries(slotsByCategory) as [ProductCategory, Slot[]][]) {
    const inCategory = products
      .filter((p) => p.category === category)
      .sort((a, b) => Number(b.featured) - Number(a.featured));
    inCategory.slice(0, slots.length).forEach((product, i) => {
      placements.push({ product, slot: slots[i] });
    });
  }
  return placements;
}

/** Point de vue caméra pour examiner un présentoir de près. */
export function focusPoseForSlot(slot: Slot): { camera: Vec3; target: Vec3 } {
  const [x, , z] = slot.position;
  const dirX = Math.sin(slot.rotationY);
  const dirZ = Math.cos(slot.rotationY);
  const distance = 2.3;
  return {
    camera: [x + dirX * distance, 1.75, z + dirZ * distance],
    target: [x, 1.25, z],
  };
}

/** Texte et couleur décoratifs du topper exposé (représentation 3D uniquement). */
export type TopperLook = { text: string; finish: "gold" | "silver" | "pink" };

const topperLooks: Record<string, TopperLook> = {
  "topper-prenom-et-age": { text: "Aïcha 30", finish: "gold" },
  "topper-joyeux-anniversaire": { text: "Joyeux\nanniversaire", finish: "pink" },
  "topper-monogramme-mariage": { text: "A & M", finish: "gold" },
  "topper-couple-maries": { text: "Mr & Mrs", finish: "silver" },
  "topper-bapteme": { text: "Baptême", finish: "pink" },
  "topper-evenement-entreprise": { text: "Golden", finish: "gold" },
};

export function topperLookFor(product: Product): TopperLook {
  return topperLooks[product.slug] ?? { text: product.name.split(" ").slice(-1)[0] ?? "Golden", finish: "gold" };
}
