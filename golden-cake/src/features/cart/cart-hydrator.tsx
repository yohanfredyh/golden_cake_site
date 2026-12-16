"use client";

import { useEffect } from "react";
import { useOrderHistory } from "@/features/orders/order-history";
import { useCartStore } from "./cart-store";

/**
 * Relit le panier et l'historique des commandes stockés après le premier affichage (pas de décalage serveur/client)
 * et le resynchronise quand il change dans un autre onglet.
 */
export function CartHydrator() {
  useEffect(() => {
    void useCartStore.persist.rehydrate();
    void useOrderHistory.persist.rehydrate();
    const onStorage = (event: StorageEvent) => {
      if (event.key === useCartStore.persist.getOptions().name) void useCartStore.persist.rehydrate();
      if (event.key === useOrderHistory.persist.getOptions().name) void useOrderHistory.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}
