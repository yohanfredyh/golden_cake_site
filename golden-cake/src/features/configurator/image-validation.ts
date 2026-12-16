/**
 * Validation des images importées par les clients (logique pure, testable).
 *
 * Principes de protection :
 *  - le type réel est déterminé par la signature binaire du fichier, jamais
 *    par son extension ni par le type annoncé par le navigateur ;
 *  - seuls JPEG, PNG et WebP sont acceptés (pas de SVG : il peut contenir du code) ;
 *  - poids et dimensions sont bornés AVANT décodage (protection contre les
 *    « bombes de décompression ») ;
 *  - l'image est ensuite ré-encodée (voir `prepare-image.ts`), ce qui supprime
 *    les métadonnées (position GPS, appareil photo…) et tout contenu caché.
 */

export type AcceptedImageType = "image/jpeg" | "image/png" | "image/webp";

export const IMAGE_RULES = {
  accept: ["image/jpeg", "image/png", "image/webp"] as AcceptedImageType[],
  acceptAttribute: "image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp",
  maxBytes: 10 * 1024 * 1024,
  minSide: 400,
  maxSide: 12000,
  maxPixels: 40_000_000,
  /** Plus grand côté de l'image préparée : A4 à 300 ppp (3508 px). */
  outputMaxSide: 3508,
  /** Octets lus pour analyser l'en-tête (les données EXIF précèdent parfois les dimensions). */
  headerBytes: 512 * 1024,
} as const;

/** Type réel d'après la signature binaire (« magic bytes »). */
export function detectImageType(bytes: Uint8Array): AcceptedImageType | null {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "image/jpeg";
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  if (bytes.length >= 8 && png.every((b, i) => bytes[i] === b)) return "image/png";
  if (bytes.length >= 12 && ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return "image/webp";
  return null;
}

function ascii(bytes: Uint8Array, start: number, length: number): string {
  return String.fromCharCode(...bytes.subarray(start, start + length));
}

const u16be = (b: Uint8Array, i: number) => (b[i] << 8) | b[i + 1];
const u32be = (b: Uint8Array, i: number) => ((b[i] << 24) | (b[i + 1] << 16) | (b[i + 2] << 8) | b[i + 3]) >>> 0;

export type Dimensions = { width: number; height: number };

/** Lit les dimensions dans l'en-tête, sans décoder l'image. `null` si illisible. */
export function readImageDimensions(bytes: Uint8Array, type: AcceptedImageType): Dimensions | null {
  if (type === "image/png") {
    if (bytes.length < 24 || ascii(bytes, 12, 4) !== "IHDR") return null;
    return { width: u32be(bytes, 16), height: u32be(bytes, 20) };
  }

  if (type === "image/jpeg") {
    let i = 2;
    while (i + 9 < bytes.length) {
      if (bytes[i] !== 0xff) return null;
      const marker = bytes[i + 1];
      if (marker === 0xff) {
        i += 1; // octet de remplissage
        continue;
      }
      // Marqueurs sans longueur
      if (marker === 0xd8 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
        i += 2;
        continue;
      }
      // SOF0-SOF15 (sauf DHT C4, JPG C8, DAC CC) : contient les dimensions
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        return { height: u16be(bytes, i + 5), width: u16be(bytes, i + 7) };
      }
      if (marker === 0xda || marker === 0xd9) return null; // début des données sans SOF
      i += 2 + u16be(bytes, i + 2);
    }
    return null;
  }

  // WebP
  if (bytes.length < 30) return null;
  const chunk = ascii(bytes, 12, 4);
  if (chunk === "VP8 ") {
    return { width: (bytes[26] | (bytes[27] << 8)) & 0x3fff, height: (bytes[28] | (bytes[29] << 8)) & 0x3fff };
  }
  if (chunk === "VP8L") {
    if (bytes[20] !== 0x2f) return null;
    const [b0, b1, b2, b3] = [bytes[21], bytes[22], bytes[23], bytes[24]];
    return {
      width: 1 + (((b1 & 0x3f) << 8) | b0),
      height: 1 + (((b3 & 0x0f) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6)),
    };
  }
  if (chunk === "VP8X") {
    return {
      width: 1 + (bytes[24] | (bytes[25] << 8) | (bytes[26] << 16)),
      height: 1 + (bytes[27] | (bytes[28] << 8) | (bytes[29] << 16)),
    };
  }
  return null;
}

export type ImageCheck =
  | { ok: true; type: AcceptedImageType; dimensions: Dimensions | null }
  | { ok: false; error: string };

const MB = 1024 * 1024;

/** Contrôles effectués avant tout décodage. */
export function checkImageFile(input: { size: number; name: string; header: Uint8Array }): ImageCheck {
  if (input.size === 0) return { ok: false, error: "Le fichier est vide." };
  if (input.size > IMAGE_RULES.maxBytes) {
    return {
      ok: false,
      error: `Fichier trop lourd (${(input.size / MB).toFixed(1).replace(".", ",")} Mo). Maximum : ${IMAGE_RULES.maxBytes / MB} Mo.`,
    };
  }

  const type = detectImageType(input.header);
  if (!type) {
    const heic = /\.(heic|heif)$/i.test(input.name);
    return {
      ok: false,
      error: heic
        ? "Format HEIC non pris en charge. Sur iPhone, partagez la photo en JPEG (ou faites une capture d'écran), puis réessayez."
        : "Format non reconnu. Formats acceptés : JPEG, PNG ou WebP.",
    };
  }

  const dimensions = readImageDimensions(input.header, type);
  if (dimensions) {
    const dimError = checkDimensions(dimensions);
    if (dimError) return { ok: false, error: dimError };
  }
  return { ok: true, type, dimensions };
}

export function checkDimensions({ width, height }: Dimensions): string | null {
  if (width < IMAGE_RULES.minSide || height < IMAGE_RULES.minSide) {
    return `Image trop petite (${width} × ${height} px). Minimum : ${IMAGE_RULES.minSide} px de côté.`;
  }
  if (width > IMAGE_RULES.maxSide || height > IMAGE_RULES.maxSide || width * height > IMAGE_RULES.maxPixels) {
    return `Image trop grande (${width} × ${height} px). Maximum : ${IMAGE_RULES.maxSide} px de côté et 40 mégapixels.`;
  }
  return null;
}

/** Dimensions de sortie : réduites pour ne pas dépasser `outputMaxSide`, jamais agrandies. */
export function outputDimensions({ width, height }: Dimensions, maxSide: number = IMAGE_RULES.outputMaxSide): Dimensions {
  const scale = Math.min(1, maxSide / Math.max(width, height));
  return { width: Math.round(width * scale), height: Math.round(height * scale) };
}

/* ─── Qualité d'impression sur feuille A4 ─────────────────────── */

export type Orientation = "portrait" | "paysage";
export type FitMode = "remplir" | "adapter";
export type PrintQuality = {
  /** Résolution effective en points par pouce sur la feuille. */
  dpi: number;
  level: "excellente" | "bonne" | "faible" | "insuffisante";
  message: string;
};

const A4_INCHES = { short: 210 / 25.4, long: 297 / 25.4 };

export function assessPrintQuality(image: Dimensions, orientation: Orientation, fit: FitMode): PrintQuality {
  const sheetW = orientation === "portrait" ? A4_INCHES.short : A4_INCHES.long;
  const sheetH = orientation === "portrait" ? A4_INCHES.long : A4_INCHES.short;
  const ratioW = image.width / sheetW;
  const ratioH = image.height / sheetH;
  // Remplir : l'image est agrandie jusqu'à couvrir toute la feuille → le côté le moins
  // fourni en pixels détermine la résolution. Adapter : elle tient entière → l'inverse.
  const dpi = Math.round(fit === "remplir" ? Math.min(ratioW, ratioH) : Math.max(ratioW, ratioH));

  if (dpi >= 200) return { dpi, level: "excellente", message: "Résolution excellente pour une impression A4." };
  if (dpi >= 120) return { dpi, level: "bonne", message: "Résolution correcte : le rendu sera net à distance normale." };
  if (dpi >= 72)
    return { dpi, level: "faible", message: "Résolution faible : l'impression risque d'être légèrement floue." };
  return {
    dpi,
    level: "insuffisante",
    message: "Résolution insuffisante : l'impression sera floue. Utilisez si possible une image plus grande.",
  };
}
