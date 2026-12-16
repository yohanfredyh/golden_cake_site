"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { deleteProduct, setProductFlag } from "../actions/products";
import type { ActionResult } from "../auth";

type Flag = "published" | "available" | "featured";

/** Interrupteur rapide (publié, disponible, mis en avant) dans la liste des produits. */
export function ProductFlagToggle({ id, flag, value, label }: { id: string; flag: Flag; value: boolean; label: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <label className="inline-flex items-center gap-2 text-xs" title={error ?? undefined}>
      <input
        type="checkbox"
        checked={value}
        disabled={pending}
        aria-label={label}
        onChange={(e) => {
          const next = e.target.checked;
          startTransition(async () => {
            const result = await setProductFlag(id, flag, next);
            setError(result.ok ? null : result.message);
          });
        }}
        className="size-4 accent-deep-gold"
      />
      {error && <span role="alert" className="text-red-800">Erreur</span>}
    </label>
  );
}

export function DeleteProductButton({ id, name }: { id: string; name: string }) {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<ActionResult | null>(null);
  return (
    <div className="flex flex-col gap-2">
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() => {
          if (!window.confirm(`Supprimer définitivement « ${name} » ? Les commandes passées restent consultables.`)) return;
          startTransition(async () => setResult(await deleteProduct(id)));
        }}
        className="border-red-800/40 text-red-800 hover:border-red-800 hover:bg-red-50"
      >
        {pending ? "Suppression…" : "Supprimer le produit"}
      </Button>
      {result && !result.ok && <p role="alert" className="text-xs text-red-800">{result.message}</p>}
    </div>
  );
}
