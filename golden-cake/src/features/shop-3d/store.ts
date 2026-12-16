import { create } from "zustand";
import { zones, type Vec3, type ZoneId } from "./zones";

export type ViewMode = "detecting" | "3d" | "2d";

/** Demande de déplacement caméra, consommée par le CameraRig (id incrémental). */
export type CameraRequest = { id: number; camera: Vec3; target: Vec3; maxDistance: number };

type ShopState = {
  mode: ViewMode;
  /** Capacités détectées au chargement (WebGL, appareil peu puissant). */
  webglSupported: boolean;
  lowPower: boolean;
  fallbackReason: string | null;
  sceneReady: boolean;
  entered: boolean;
  currentZone: ZoneId;
  hoveredSlug: string | null;
  selectedSlug: string | null;
  helpOpen: boolean;
  cameraRequest: CameraRequest;
  /** Déplacement « clic au sol » (id incrémental). */
  walkRequest: { id: number; x: number; z: number } | null;

  setMode: (mode: ViewMode, reason?: string | null) => void;
  /** Réinitialise l'état et applique le résultat de la détection (un seul rendu). */
  init: (capabilities: { webgl: boolean; lowPower: boolean; reason?: string }) => void;
  setSceneReady: () => void;
  enter: () => void;
  goToZone: (zone: ZoneId) => void;
  focusOn: (slug: string, camera: Vec3, target: Vec3) => void;
  walkTo: (x: number, z: number) => void;
  setCurrentZone: (zone: ZoneId) => void;
  setHovered: (slug: string | null) => void;
  closeProduct: () => void;
  setHelpOpen: (open: boolean) => void;
  reset: () => void;
};

let requestId = 0;
const requestFor = (zone: ZoneId): CameraRequest => ({
  id: ++requestId,
  camera: zones[zone].camera,
  target: zones[zone].target,
  maxDistance: zones[zone].maxDistance,
});

const initial = () => ({
  mode: "detecting" as ViewMode,
  webglSupported: false,
  lowPower: true,
  fallbackReason: null,
  sceneReady: false,
  entered: false,
  currentZone: "exterieur" as ZoneId,
  hoveredSlug: null,
  selectedSlug: null,
  helpOpen: false,
  cameraRequest: requestFor("exterieur"),
  walkRequest: null,
});

export const useShopStore = create<ShopState>((set) => ({
  ...initial(),

  setMode: (mode, reason = null) => set({ mode, fallbackReason: reason }),
  init: ({ webgl, lowPower, reason }) =>
    set({
      ...initial(),
      webglSupported: webgl,
      lowPower,
      mode: webgl ? "3d" : "2d",
      fallbackReason: webgl ? null : (reason ?? null),
    }),
  setSceneReady: () => set({ sceneReady: true }),
  enter: () => set({ entered: true, currentZone: "accueil", cameraRequest: requestFor("accueil") }),
  goToZone: (zone) =>
    set({ currentZone: zone, selectedSlug: null, cameraRequest: requestFor(zone), entered: true }),
  focusOn: (slug, camera, target) =>
    set({
      selectedSlug: slug,
      hoveredSlug: null,
      cameraRequest: { id: ++requestId, camera, target, maxDistance: 7 },
    }),
  walkTo: (x, z) => set({ walkRequest: { id: ++requestId, x, z }, entered: true }),
  setCurrentZone: (zone) => set((s) => (s.currentZone === zone ? s : { currentZone: zone })),
  setHovered: (slug) => set((s) => (s.hoveredSlug === slug ? s : { hoveredSlug: slug })),
  closeProduct: () => set({ selectedSlug: null }),
  setHelpOpen: (open) => set({ helpOpen: open }),
  reset: () => set(initial()),
}));
