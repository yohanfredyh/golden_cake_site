import {
  checkDimensions,
  checkImageFile,
  IMAGE_RULES,
  outputDimensions,
  type AcceptedImageType,
} from "./image-validation";

export type PreparedImage = {
  /** Fichier ré-encodé, sans métadonnées, prêt à être envoyé. */
  file: File;
  /** URL locale (blob:) pour l'aperçu — à révoquer via `releasePreparedImage`. */
  url: string;
  width: number;
  height: number;
  originalName: string;
  originalWidth: number;
  originalHeight: number;
};

export class ImageImportError extends Error {}

/**
 * Valide puis prépare l'image dans le navigateur. Rien n'est envoyé à un serveur.
 *
 * 1. Contrôle du poids, de la signature binaire et des dimensions d'en-tête.
 * 2. Décodage par le navigateur (échoue si le fichier est corrompu ou piégé).
 * 3. Redessin sur un canvas et ré-encodage : les métadonnées EXIF (GPS, appareil),
 *    profils et données annexes sont supprimés ; l'orientation est appliquée.
 */
export async function prepareImage(
  file: File,
  { maxSide = IMAGE_RULES.outputMaxSide }: { maxSide?: number } = {},
): Promise<PreparedImage> {
  const header = new Uint8Array(await file.slice(0, IMAGE_RULES.headerBytes).arrayBuffer());
  const check = checkImageFile({ size: file.size, name: file.name, header });
  if (!check.ok) throw new ImageImportError(check.error);

  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new ImageImportError("Cette image est illisible ou endommagée. Essayez avec un autre fichier.");
  }

  try {
    const dimError = checkDimensions({ width: bitmap.width, height: bitmap.height });
    if (dimError) throw new ImageImportError(dimError);

    const out = outputDimensions({ width: bitmap.width, height: bitmap.height }, maxSide);
    const canvas = document.createElement("canvas");
    canvas.width = out.width;
    canvas.height = out.height;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new ImageImportError("Votre navigateur ne permet pas de préparer l'image.");
    ctx.imageSmoothingQuality = "high";

    // PNG conservé (transparence des logos) ; sinon JPEG de haute qualité.
    const outputType: AcceptedImageType = check.type === "image/png" ? "image/png" : "image/jpeg";
    if (outputType === "image/jpeg") {
      ctx.fillStyle = "#FFFFFF";
      ctx.fillRect(0, 0, out.width, out.height);
    }
    ctx.drawImage(bitmap, 0, 0, out.width, out.height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, outputType, 0.92));
    if (!blob) throw new ImageImportError("La préparation de l'image a échoué. Réessayez.");

    const extension = outputType === "image/png" ? "png" : "jpg";
    const prepared = new File([blob], `golden-cake-impression.${extension}`, { type: outputType });
    return {
      file: prepared,
      url: URL.createObjectURL(prepared),
      width: out.width,
      height: out.height,
      originalName: file.name.slice(0, 120),
      originalWidth: bitmap.width,
      originalHeight: bitmap.height,
    };
  } finally {
    bitmap.close();
  }
}

export function releasePreparedImage(image: PreparedImage | null) {
  if (image) URL.revokeObjectURL(image.url);
}

/** Recrée une image préparée à partir de sa copie locale (panier). */
export function preparedFromStored(stored: {
  blob: Blob;
  type: string;
  width: number;
  height: number;
  originalName: string;
}): PreparedImage {
  const extension = stored.type === "image/png" ? "png" : "jpg";
  const file = new File([stored.blob], `golden-cake-impression.${extension}`, { type: stored.type });
  return {
    file,
    url: URL.createObjectURL(file),
    width: stored.width,
    height: stored.height,
    originalName: stored.originalName,
    originalWidth: stored.width,
    originalHeight: stored.height,
  };
}
