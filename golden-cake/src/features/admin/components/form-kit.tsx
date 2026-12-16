"use client";

import { startTransition, useActionState, type FormEvent, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import type { ActionResult } from "../auth";

type FormAction = (prev: ActionResult | null, formData: FormData) => Promise<ActionResult>;

/**
 * Formulaire relié à une action serveur. L'envoi passe par `onSubmit` (et non
 * `<form action>`) pour que React ne vide pas les champs si la validation échoue.
 */
export function useAdminForm(action: FormAction) {
  const [state, dispatch, pending] = useActionState(action, null);
  const onSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    startTransition(() => dispatch(formData));
  };
  return { state, onSubmit, pending, errors: state?.errors ?? {} };
}

/** Message de résultat (succès ou erreur), annoncé aux lecteurs d'écran. */
export function FormStatus({ state, className }: { state: ActionResult | null; className?: string }) {
  return (
    <p
      role="status"
      aria-live="polite"
      className={cn(
        "text-sm font-medium empty:hidden",
        state?.ok ? "text-emerald-800" : "text-red-800",
        className,
      )}
    >
      {state?.message ?? ""}
    </p>
  );
}

export function SubmitButton({ pending, children, pendingLabel = "Enregistrement…" }: {
  pending: boolean;
  children: ReactNode;
  pendingLabel?: string;
}) {
  return (
    <Button type="submit" disabled={pending} aria-busy={pending}>
      {pending ? pendingLabel : children}
    </Button>
  );
}

/** Case à cocher avec libellé, pour les formulaires de l'administration. */
export function Checkbox({ name, label, defaultChecked, value, hint }: {
  name: string;
  label: string;
  defaultChecked?: boolean;
  value?: string;
  hint?: string;
}) {
  return (
    <label className="flex items-start gap-3 text-sm text-chocolate">
      <input
        type="checkbox"
        name={name}
        value={value ?? "on"}
        defaultChecked={defaultChecked}
        className="mt-0.5 size-4 accent-deep-gold"
      />
      <span>
        {label}
        {hint && <span className="block text-xs text-text-muted">{hint}</span>}
      </span>
    </label>
  );
}
