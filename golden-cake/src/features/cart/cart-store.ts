"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { CART_LIMITS, randomId, sanitizeStoredItems, type CartItem } from "./cart-logic";
import { deleteCartImage } from "./image-store";

export type NewCartItem = Pick<CartItem, "slug" | "selections" | "quantity" | "imageId">;

type CartState = {
  items: CartItem[];
  /** Vrai une fois le panier relu depuis le navigateur (évite tout décalage d'affichage). */
  hydrated: boolean;
  /** Ajoute des articles ; renvoie les identifiants créés (limite : CART_LIMITS.maxItems). */
  add: (entries: NewCartItem[]) => string[];
  update: (id: string, patch: Partial<Pick<CartItem, "selections" | "quantity" | "imageId">>) => void;
  remove: (id: string) => void;
  duplicate: (id: string) => void;
  clear: () => void;
};

/** Supprime une image locale si plus aucun article ne l'utilise. */
function releaseImage(imageId: string | undefined, remaining: CartItem[]) {
  if (imageId && !remaining.some((i) => i.imageId === imageId)) void deleteCartImage(imageId);
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      hydrated: false,

      add: (entries) => {
        const room = CART_LIMITS.maxItems - get().items.length;
        const now = Date.now();
        const created = entries.slice(0, Math.max(0, room)).map((entry, i) => ({
          ...entry,
          id: randomId(),
          quantity: Math.min(CART_LIMITS.maxQuantity, Math.max(1, Math.round(entry.quantity))),
          addedAt: now + i,
        }));
        set({ items: [...get().items, ...created] });
        return created.map((c) => c.id);
      },

      update: (id, patch) => {
        const current = get().items.find((i) => i.id === id);
        if (!current) return;
        const items = get().items.map((i) => (i.id === id ? { ...i, ...patch } : i));
        set({ items });
        if ("imageId" in patch && patch.imageId !== current.imageId) releaseImage(current.imageId, items);
      },

      remove: (id) => {
        const removed = get().items.find((i) => i.id === id);
        const items = get().items.filter((i) => i.id !== id);
        set({ items });
        releaseImage(removed?.imageId, items);
      },

      duplicate: (id) => {
        const items = get().items;
        const source = items.find((i) => i.id === id);
        if (!source || items.length >= CART_LIMITS.maxItems) return;
        const copy = { ...source, id: randomId(), addedAt: Date.now() };
        const index = items.indexOf(source);
        set({ items: [...items.slice(0, index + 1), copy, ...items.slice(index + 1)] });
      },

      clear: () => {
        const imageIds = new Set(get().items.map((i) => i.imageId).filter(Boolean));
        set({ items: [] });
        imageIds.forEach((imageId) => void deleteCartImage(imageId as string));
      },
    }),
    {
      name: "golden-cake-panier",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ items: state.items }),
      // Le contenu stocké est revalidé : rien n'est accepté sans contrôle.
      // (les articles ajoutés avant la relecture, très rare, sont conservés).
      merge: (persisted, current) => {
        const stored = sanitizeStoredItems((persisted as { items?: unknown } | undefined)?.items);
        const ids = new Set(stored.map((i) => i.id));
        const pending = current.hydrated ? [] : current.items.filter((i) => !ids.has(i.id));
        return { ...current, items: [...stored, ...pending].slice(0, CART_LIMITS.maxItems) };
      },
      skipHydration: true,
      onRehydrateStorage: () => () => useCartStore.setState({ hydrated: true }),
    },
  ),
);

/** Nombre total d'articles (quantités cumulées). */
export const selectCartCount = (state: CartState) => state.items.reduce((n, i) => n + i.quantity, 0);
