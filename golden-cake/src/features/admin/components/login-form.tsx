"use client";

import { Field, Input } from "@/components/ui/form-controls";
import { signIn } from "../session-actions";
import { FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export function LoginForm() {
  const { state, onSubmit, pending, errors } = useAdminForm(signIn);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <Field label="Adresse e-mail" error={errors.email} required>
        {(a) => <Input {...a} name="email" type="email" autoComplete="username" required maxLength={200} />}
      </Field>
      <Field label="Mot de passe" error={errors.password} required>
        {(a) => <Input {...a} name="password" type="password" autoComplete="current-password" required maxLength={200} />}
      </Field>
      <FormStatus state={state} />
      <SubmitButton pending={pending} pendingLabel="Connexion…">
        Se connecter
      </SubmitButton>
    </form>
  );
}
