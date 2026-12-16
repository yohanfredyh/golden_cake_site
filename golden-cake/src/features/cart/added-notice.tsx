"use client";

import { ArrowRight, CheckCircle2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { CART_LIMITS } from "./cart-logic";

export type AddResult = { requested: number; added: number; at: number; updated?: boolean };

/** Confirmation (ou limite atteinte) après un ajout au panier. */
export function AddedNotice({ result }: { result: AddResult | null }) {
  if (!result) return null;
  const missing = result.requested - result.added;
  return (
    <p key={result.at} role="status" className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-2xl bg-rose/60 px-4 py-3 text-sm">
      {missing > 0 ? (
        <TriangleAlert className="size-4 shrink-0" aria-hidden="true" />
      ) : (
        <CheckCircle2 className="size-4 shrink-0" aria-hidden="true" />
      )}
      <span>
        {result.updated
          ? "Votre panier a été mis à jour."
          : result.added === 0
            ? `Votre panier est plein (${CART_LIMITS.maxItems} articles maximum).`
            : `${result.added > 1 ? `${result.added} créations ajoutées` : "Ajouté"} au panier.${missing > 0 ? ` ${missing} non ajoutée(s) : panier plein.` : ""}`}
      </span>
      <Link href="/panier" className="inline-flex items-center gap-1 font-medium underline decoration-gold underline-offset-4">
        Voir le panier <ArrowRight className="size-3.5" aria-hidden="true" />
      </Link>
    </p>
  );
}
