import * as THREE from "three";

/** Contour en arche (rectangle surmonté d'un demi-cercle), base centrée en (cx, y0). */
function archPath<T extends THREE.Path>(path: T, cx: number, y0: number, width: number, height: number): T {
  const r = width / 2;
  const straight = Math.max(0, height - r);
  path.moveTo(cx - r, y0);
  path.lineTo(cx + r, y0);
  path.lineTo(cx + r, y0 + straight);
  path.absarc(cx, y0 + straight, r, 0, Math.PI, false);
  path.lineTo(cx - r, y0);
  return path;
}

export function archShape(width: number, height: number, cx = 0, y0 = 0): THREE.Shape {
  return archPath(new THREE.Shape(), cx, y0, width, height);
}

export function archHole(width: number, height: number, cx = 0, y0 = 0): THREE.Path {
  return archPath(new THREE.Path(), cx, y0, width, height);
}

/** Cadre en arche (anneau) d'épaisseur `border`. */
export function archFrameShape(width: number, height: number, border: number): THREE.Shape {
  // Arcs concentriques : l'arche extérieure part de -border et monte de height + 2·border.
  const outer = archShape(width + border * 2, height + border * 2, 0, -border);
  outer.holes.push(archHole(width, height));
  return outer;
}

/** Façade : rectangle percé d'ouvertures en arche. */
export function facadeShape(
  width: number,
  height: number,
  openings: { cx: number; y0: number; width: number; height: number }[],
): THREE.Shape {
  const shape = new THREE.Shape();
  shape.moveTo(-width / 2, 0);
  shape.lineTo(width / 2, 0);
  shape.lineTo(width / 2, height);
  shape.lineTo(-width / 2, height);
  shape.lineTo(-width / 2, 0);
  for (const o of openings) shape.holes.push(archHole(o.width, o.height, o.cx, o.y0));
  return shape;
}

/** Générateur pseudo-aléatoire déterministe (rendu identique à chaque visite). */
export function seededRandom(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}
