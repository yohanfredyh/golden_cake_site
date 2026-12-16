"use client";

import { CheckCircle2, ImageUp, Loader2, ShieldCheck, Trash2, TriangleAlert } from "lucide-react";
import { useId, useRef, useState, type DragEvent } from "react";
import { cn } from "@/lib/utils";
import { assessPrintQuality, IMAGE_RULES, type FitMode, type Orientation } from "./image-validation";
import { ImageImportError, prepareImage, type PreparedImage } from "./prepare-image";

const qualityStyles = {
  excellente: "bg-[#E4EFE2] text-[#24502A]",
  bonne: "bg-[#E4EFE2] text-[#24502A]",
  faible: "bg-[#FBEBD3] text-[#6B4210]",
  insuffisante: "bg-[#F8DEDC] text-[#7A1F1A]",
} as const;

function formatBytes(bytes: number) {
  return bytes > 1024 * 1024
    ? `${(bytes / 1024 / 1024).toFixed(1).replace(".", ",")} Mo`
    : `${Math.round(bytes / 1024)} Ko`;
}

export function ImageUpload({
  image,
  onImage,
  rights,
  onRights,
  orientation,
  fit,
  error,
}: {
  image: PreparedImage | null;
  onImage: (image: PreparedImage | null) => void;
  rights: boolean;
  onRights: (value: boolean) => void;
  orientation: Orientation;
  fit: FitMode;
  /** Erreur de validation de la commande (image ou droits manquants). */
  error?: string | null;
}) {
  const inputId = useId();
  const rightsId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  async function handleFile(file: File | undefined) {
    if (!file) return;
    setBusy(true);
    setImportError(null);
    try {
      onImage(await prepareImage(file));
    } catch (e) {
      setImportError(e instanceof ImageImportError ? e.message : "Import impossible. Réessayez avec un autre fichier.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  function onDrop(e: DragEvent<HTMLLabelElement>) {
    e.preventDefault();
    setDragging(false);
    void handleFile(e.dataTransfer.files[0]);
  }

  const quality = image ? assessPrintQuality(image, orientation, fit) : null;
  const shownError = importError ?? error;

  return (
    <div className="flex flex-col gap-4">
      <input
        ref={inputRef}
        id={inputId}
        type="file"
        accept={IMAGE_RULES.acceptAttribute}
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
        aria-describedby={`${inputId}-rules`}
        disabled={busy}
      />

      {image ? (
        <div className="flex flex-col gap-4 rounded-2xl border border-sand bg-ivory p-4 sm:flex-row sm:items-center">
          {/* eslint-disable-next-line @next/next/no-img-element -- URL blob: locale, non optimisable par next/image */}
          <img src={image.url} alt="Votre image importée" className="h-28 w-28 shrink-0 rounded-xl border border-sand object-cover" />
          <div className="flex min-w-0 flex-1 flex-col gap-1.5 text-sm">
            <p className="flex items-center gap-1.5 font-medium">
              <CheckCircle2 className="size-4 shrink-0 text-[#2E6B34]" aria-hidden="true" />
              Image prête
            </p>
            <p className="truncate text-text-muted" title={image.originalName}>
              {image.originalName}
            </p>
            <p className="text-text-muted">
              {image.width} × {image.height} px · {formatBytes(image.file.size)}
            </p>
            {quality && (
              <p className={cn("w-fit rounded-full px-3 py-1 text-xs font-medium", qualityStyles[quality.level])}>
                Qualité {quality.level} ({quality.dpi} ppp) — {quality.message}
              </p>
            )}
          </div>
          <div className="flex gap-2 sm:flex-col">
            <label htmlFor={inputId} className="cursor-pointer rounded-full border border-chocolate/30 px-4 py-2 text-center text-sm hover:border-chocolate">
              Remplacer
            </label>
            <button
              type="button"
              onClick={() => onImage(null)}
              className="inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm hover:bg-rose/60"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Retirer
            </button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center gap-3 rounded-2xl border-2 border-dashed px-6 py-10 text-center transition-colors",
            dragging ? "border-chocolate bg-rose/60" : "border-nude bg-ivory hover:border-chocolate/60 hover:bg-rose/30",
            busy && "pointer-events-none opacity-70",
          )}
        >
          {busy ? (
            <Loader2 className="size-8 animate-spin" aria-hidden="true" />
          ) : (
            <ImageUp className="size-8" strokeWidth={1.4} aria-hidden="true" />
          )}
          <span className="font-medium">{busy ? "Préparation de l'image…" : "Choisir une image ou la déposer ici"}</span>
          <span className="text-xs text-text-muted">Photo, logo ou illustration</span>
        </label>
      )}

      <p id={`${inputId}-rules`} className="text-xs text-text-muted">
        JPEG, PNG ou WebP · {IMAGE_RULES.maxBytes / 1024 / 1024} Mo maximum · au moins {IMAGE_RULES.minSide} px de côté.
        Idéal : 2480 × 3508 px (A4 à 300 ppp).
      </p>

      <p className="flex gap-2 rounded-xl bg-cream p-3 text-xs leading-relaxed">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
        Votre image est vérifiée et préparée sur votre appareil : elle n&apos;est envoyée à aucun serveur. Ses
        métadonnées (position GPS, modèle d&apos;appareil…) sont supprimées.
      </p>

      <div className="flex items-start gap-3">
        <input
          id={rightsId}
          type="checkbox"
          checked={rights}
          onChange={(e) => onRights(e.target.checked)}
          className="mt-0.5 size-5 shrink-0 accent-chocolate"
        />
        <label htmlFor={rightsId} className="text-sm leading-relaxed">
          Je certifie disposer des droits sur cette image (photo personnelle, logo de mon entreprise…) et
          qu&apos;elle ne contient aucun contenu illicite.
        </label>
      </div>

      {shownError && (
        <p role="alert" className="flex items-start gap-2 text-sm font-medium text-red-800">
          <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
          {shownError}
        </p>
      )}
    </div>
  );
}
