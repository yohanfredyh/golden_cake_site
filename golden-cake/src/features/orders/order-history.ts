"use client";

import { z } from "zod";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

/**
 * Historique des commandes envoyées depuis CET appareil (référence, date, total).
 * Il permet de relancer Golden Cake au sujet d'une commande. Les commandes seront
 * enregistrées côté serveur avec le backend (phase 10).
 */

export const ORDER_HISTORY_MAX = 10;

export const orderEntrySchema = z.object({
  reference: z.string().min(1).max(30),
  sentAt: z.number(),
  total: z.number().int().min(0),
  provisional: z.boolean(),
  items: z.array(z.object({ name: z.string().max(120), quantity: z.number().int().min(1).max(99) })).max(30),
});

export type OrderEntry = z.infer<typeof orderEntrySchema>;

export function sanitizeOrderHistory(raw: unknown): OrderEntry[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((e) => orderEntrySchema.safeParse(e))
    .filter((r) => r.success)
    .map((r) => r.data)
    .slice(0, ORDER_HISTORY_MAX);
}

type OrderHistoryState = {
  orders: OrderEntry[];
  hydrated: boolean;
  record: (entry: OrderEntry) => void;
  remove: (reference: string) => void;
  clear: () => void;
};

export const useOrderHistory = create<OrderHistoryState>()(
  persist(
    (set, get) => ({
      orders: [],
      hydrated: false,
      record: (entry) =>
        set({ orders: [entry, ...get().orders.filter((o) => o.reference !== entry.reference)].slice(0, ORDER_HISTORY_MAX) }),
      remove: (reference) => set({ orders: get().orders.filter((o) => o.reference !== reference) }),
      clear: () => set({ orders: [] }),
    }),
    {
      name: "golden-cake-commandes",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ orders: state.orders }),
      merge: (persisted, current) => ({
        ...current,
        orders: sanitizeOrderHistory((persisted as { orders?: unknown } | undefined)?.orders),
      }),
      skipHydration: true,
      onRehydrateStorage: () => () => useOrderHistory.setState({ hydrated: true }),
    },
  ),
);
