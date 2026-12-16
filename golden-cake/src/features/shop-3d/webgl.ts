/** Détecte la prise en charge de WebGL (2 de préférence, 1 sinon). */
export function detectWebGL(): { supported: boolean; reason?: string } {
  if (typeof window === "undefined") return { supported: false, reason: "Rendu serveur" };
  try {
    const canvas = document.createElement("canvas");
    const gl =
      (canvas.getContext("webgl2") as WebGL2RenderingContext | null) ??
      (canvas.getContext("webgl") as WebGLRenderingContext | null);
    if (!gl) {
      return { supported: false, reason: "Votre navigateur ou appareil ne prend pas en charge la 3D (WebGL)." };
    }
    // Libère immédiatement le contexte de test.
    gl.getExtension("WEBGL_lose_context")?.loseContext();
    return { supported: true };
  } catch {
    return { supported: false, reason: "La 3D est désactivée ou indisponible sur cet appareil." };
  }
}

/** Appareil tactile / petit écran : qualité graphique réduite par défaut. */
export function isLowPowerDevice(): boolean {
  if (typeof window === "undefined") return true;
  const coarse = window.matchMedia("(pointer: coarse)").matches;
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  return coarse || (memory !== undefined && memory <= 4);
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
