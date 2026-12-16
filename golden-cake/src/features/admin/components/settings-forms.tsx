"use client";

import { Field, Input } from "@/components/ui/form-controls";
import { saveSettings } from "../actions/settings";
import { changePassword } from "../session-actions";
import { FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export type SettingsValues = {
  contact_email: string | null;
  contact_phone: string | null;
  address: string | null;
  city: string | null;
  opening_hours: string | null;
  instagram_url: string | null;
  facebook_url: string | null;
  tiktok_url: string | null;
};

/**
 * Un champ vide reprend la valeur de la configuration du site (fichier .env)
 * si elle existe ; sinon l'information n'est pas affichée.
 */
export function SettingsForm({ values, fallbacks }: { values: SettingsValues; fallbacks: Partial<Record<keyof SettingsValues, string | null>> }) {
  const { state, onSubmit, pending, errors } = useAdminForm(saveSettings);
  const text = (name: keyof SettingsValues, label: string, props: { type?: string; max: number; placeholder?: string }) => (
    <Field
      label={label}
      hint={fallbacks[name] ? `Vide : « ${fallbacks[name]} » (configuration du site).` : "Vide : non affiché sur le site."}
      error={errors[name]}
    >
      {(a) => (
        <Input
          {...a}
          name={name}
          type={props.type ?? "text"}
          defaultValue={values[name] ?? ""}
          maxLength={props.max}
          placeholder={props.placeholder}
        />
      )}
    </Field>
  );
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 md:grid-cols-2">
        {text("contact_email", "E-mail de contact", { type: "email", max: 200 })}
        {text("contact_phone", "Téléphone", { max: 40 })}
        {text("address", "Adresse", { max: 300 })}
        {text("city", "Ville", { max: 120 })}
        {text("opening_hours", "Horaires", { max: 200, placeholder: "Du lundi au samedi, de 10 h à 20 h" })}
      </div>
      <h2 className="mt-2 font-display text-xl">Réseaux sociaux</h2>
      <p className="-mt-2 text-xs text-text-muted">Adresses complètes commençant par https://.</p>
      <div className="grid gap-4 md:grid-cols-3">
        {text("instagram_url", "Instagram", { type: "url", max: 300, placeholder: "https://instagram.com/…" })}
        {text("facebook_url", "Facebook", { type: "url", max: 300, placeholder: "https://facebook.com/…" })}
        {text("tiktok_url", "TikTok", { type: "url", max: 300, placeholder: "https://tiktok.com/@…" })}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SubmitButton pending={pending}>Enregistrer</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}

export function PasswordForm() {
  const { state, onSubmit, pending, errors } = useAdminForm(changePassword);
  return (
    <form onSubmit={onSubmit} className="flex max-w-md flex-col gap-4" noValidate>
      <Field label="Mot de passe actuel" error={errors.current} required>
        {(a) => <Input {...a} name="current" type="password" autoComplete="current-password" required />}
      </Field>
      <Field label="Nouveau mot de passe" hint="12 caractères minimum, avec une majuscule, une minuscule et un chiffre." error={errors.next} required>
        {(a) => <Input {...a} name="next" type="password" autoComplete="new-password" required minLength={12} maxLength={128} />}
      </Field>
      <Field label="Confirmer le nouveau mot de passe" error={errors.confirm} required>
        {(a) => <Input {...a} name="confirm" type="password" autoComplete="new-password" required />}
      </Field>
      <FormStatus state={state} />
      <SubmitButton pending={pending}>Changer le mot de passe</SubmitButton>
    </form>
  );
}
