"use client";

import { useEffect, useState } from "react";
import { loadCartImage, type StoredImage } from "./image-store";

export type LoadedCartImage = StoredImage & { url: string };

/** Charge les images locales du panier (URL blob: révoquées automatiquement). */
export function useCartImages(imageIds: string[]): Record<string, LoadedCartImage> {
  const key = [...new Set(imageIds)].sort().join("|");
  const [images, setImages] = useState<Record<string, LoadedCartImage>>({});

  useEffect(() => {
    const ids = key ? key.split("|") : [];
    let cancelled = false;
    const urls: string[] = [];
    void Promise.all(ids.map(async (id) => [id, await loadCartImage(id)] as const)).then((entries) => {
      if (cancelled) return;
      const next: Record<string, LoadedCartImage> = {};
      for (const [id, stored] of entries) {
        if (!stored) continue;
        const url = URL.createObjectURL(stored.blob);
        urls.push(url);
        next[id] = { ...stored, url };
      }
      setImages(next);
    });
    return () => {
      cancelled = true;
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [key]);

  return images;
}
