/**
 * Espaces de la boutique virtuelle et points de vue caméra associés.
 *
 * Repère (mètres) : la façade est en z = 0, l'intérieur s'étend vers z = -12,
 * de x = -8 (espace Cake Toppers) à x = +8 (espace Impression comestible).
 */

export type ZoneId = "exterieur" | "accueil" | "cake-toppers" | "impression";

export type Vec3 = [number, number, number];

export type Zone = {
  id: ZoneId;
  label: string;
  shortLabel: string;
  description: string;
  camera: Vec3;
  target: Vec3;
  /** Recul maximal autorisé dans cet espace. */
  maxDistance: number;
};

export const zones: Record<ZoneId, Zone> = {
  exterieur: {
    id: "exterieur",
    label: "Devant la boutique",
    shortLabel: "Extérieur",
    description: "La façade Golden Cake et son entrée.",
    camera: [0, 2.2, 12.5],
    target: [0, 2.4, 0],
    maxDistance: 18,
  },
  accueil: {
    id: "accueil",
    label: "Accueil",
    shortLabel: "Accueil",
    description: "L'espace de réception, ses vitrines et son comptoir.",
    camera: [0, 1.75, -1.4],
    target: [0, 1.4, -7.5],
    maxDistance: 7,
  },
  "cake-toppers": {
    id: "cake-toppers",
    label: "Espace Cake Toppers",
    shortLabel: "Cake Toppers",
    description: "Nos toppers présentés par occasion.",
    camera: [-1.6, 1.95, -6],
    target: [-6.5, 1.2, -6],
    maxDistance: 7,
  },
  impression: {
    id: "impression",
    label: "Atelier Impression comestible",
    shortLabel: "Impression",
    description: "Nos impressions sur feuilles comestibles A4.",
    camera: [2.3, 1.9, -6],
    target: [6.2, 1.1, -6],
    maxDistance: 7,
  },
};

export const zoneOrder: ZoneId[] = ["exterieur", "accueil", "cake-toppers", "impression"];

/**
 * Espace courant (affichage « Vous êtes ici ») :
 * dehors si la caméra est devant la façade, sinon selon la direction regardée.
 */
export function zoneFromView(camera: Vec3, target: Vec3): ZoneId {
  if (camera[2] > 0.2) return "exterieur";
  if (target[0] < -3) return "cake-toppers";
  if (target[0] > 3) return "impression";
  return "accueil";
}

/** Dimensions de la boutique (partagées par la scène et la logique). */
export const BUILDING = {
  halfWidth: 8,
  depth: 12,
  height: 5.2,
  doorWidth: 2.6,
  doorHeight: 3.4,
} as const;
