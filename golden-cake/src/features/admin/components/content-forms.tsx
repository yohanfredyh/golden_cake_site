"use client";

import { useState, useTransition, type ChangeEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { categoryLabels, occasionLabels } from "@/features/catalog/constants";
import { IMAGE_RULES } from "@/features/configurator/image-validation";
import { buckets } from "@/lib/supabase/env";
import {
  createGalleryItem,
  deleteGalleryItem,
  deleteTestimonial,
  saveTestimonial,
  setGalleryPublished,
} from "../actions/content";
import type { ActionResult } from "../auth";
import { CATEGORIES, OCCASIONS } from "../schemas";
import { removePublicPhoto, uploadPublicPhoto, type UploadedPhoto } from "../upload";
import { Checkbox, FormStatus, SubmitButton, useAdminForm } from "./form-kit";

/* ─── Témoignages ─────────────────────────────────────────────── */

export type TestimonialValues = {
  id: string;
  author: string;
  occasion: string | null;
  quote: string;
  rating: number | null;
  published: boolean;
  sort_order: number;
};

export function TestimonialForm({ testimonial }: { testimonial: TestimonialValues | null }) {
  const { state, onSubmit, pending, errors } = useAdminForm(saveTestimonial.bind(null, testimonial?.id ?? null));
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nom du client" hint="Prénom ou prénom + initiale, avec son accord." error={errors.author} required>
          {(a) => <Input {...a} name="author" defaultValue={testimonial?.author} maxLength={80} required />}
        </Field>
        <Field label="Occasion" hint="Ex. : anniversaire de Fatou" error={errors.occasion}>
          {(a) => <Input {...a} name="occasion" defaultValue={testimonial?.occasion ?? ""} maxLength={80} />}
        </Field>
      </div>
      <Field label="Témoignage" error={errors.quote} required>
        {(a) => <Textarea {...a} name="quote" defaultValue={testimonial?.quote} maxLength={600} required />}
      </Field>
      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Note" error={errors.rating}>
          {(a) => (
            <Select {...a} name="rating" defaultValue={testimonial?.rating?.toString() ?? ""}>
              <option value="">Sans note</option>
              {[5, 4, 3, 2, 1].map((n) => (
                <option key={n} value={n}>{n} / 5</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Ordre" error={errors.sort_order}>
          {(a) => <Input {...a} name="sort_order" type="number" inputMode="numeric" defaultValue={testimonial?.sort_order ?? 0} />}
        </Field>
        <div className="flex items-end pb-3">
          <Checkbox name="published" label="Publié sur le site" defaultChecked={testimonial?.published ?? true} />
        </div>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SubmitButton pending={pending}>{testimonial ? "Enregistrer" : "Ajouter le témoignage"}</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}

/** Bouton de suppression avec confirmation, pour une action prenant un identifiant. */
export function DeleteButton({ action, confirmText, label = "Supprimer" }: {
  action: () => Promise<ActionResult>;
  confirmText: string;
  label?: string;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        variant="ghost"
        size="sm"
        disabled={pending}
        className="text-red-800 hover:bg-red-50"
        onClick={() => {
          if (!window.confirm(confirmText)) return;
          startTransition(async () => {
            const result = await action();
            setError(result.ok ? null : result.message);
          });
        }}
      >
        {pending ? "Suppression…" : label}
      </Button>
      {error && <span role="alert" className="text-xs text-red-800">{error}</span>}
    </span>
  );
}

export function DeleteTestimonialButton({ id }: { id: string }) {
  return <DeleteButton action={() => deleteTestimonial(id)} confirmText="Supprimer définitivement ce témoignage ?" />;
}

/* ─── Galerie ─────────────────────────────────────────────────── */

export function GalleryUploader() {
  const { state, onSubmit, pending, errors } = useAdminForm(createGalleryItem);
  const [photo, setPhoto] = useState<UploadedPhoto | null>(null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  async function onFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setPhotoError(null);
    try {
      const uploaded = await uploadPublicPhoto(buckets.gallery, "items", file);
      if (photo) await removePublicPhoto(buckets.gallery, photo.path);
      setPhoto(uploaded);
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Envoi impossible.");
    } finally {
      setUploading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 md:grid-cols-[220px_1fr]" noValidate>
      <div className="flex flex-col gap-2">
        {photo ? (
          // eslint-disable-next-line @next/next/no-img-element -- aperçu du stockage Supabase
          <img src={photo.url} alt="Aperçu de la photo envoyée" className="aspect-square w-full rounded-xl border border-sand object-cover" />
        ) : (
          <div className="flex aspect-square w-full items-center justify-center rounded-xl border border-dashed border-deep-gold/50 p-4 text-center text-xs text-text-muted">
            Aucune photo choisie
          </div>
        )}
        <label className="flex flex-col gap-1.5 text-sm font-medium">
          {photo ? "Changer de photo" : "Choisir une photo"}
          <input
            type="file"
            accept={IMAGE_RULES.acceptAttribute}
            onChange={onFile}
            disabled={uploading}
            className="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-chocolate"
          />
        </label>
        <p className="text-xs text-text-muted" role="status">
          {uploading ? "Préparation et envoi…" : "JPEG, PNG ou WebP. Les métadonnées (GPS…) sont supprimées."}
        </p>
        {(photoError || errors.image_path) && (
          <p role="alert" className="text-xs font-medium text-red-800">{photoError ?? "Choisissez une photo."}</p>
        )}
      </div>
      <div className="flex flex-col gap-4">
        <input type="hidden" name="image_path" value={photo?.path ?? ""} />
        <input type="hidden" name="width" value={photo?.width ?? ""} />
        <input type="hidden" name="height" value={photo?.height ?? ""} />
        <Field label="Titre (texte alternatif)" hint="Décrit la création : il est lu par les lecteurs d'écran." error={errors.title} required>
          {(a) => <Input {...a} name="title" maxLength={120} required />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Occasion" error={errors.occasion}>
            {(a) => (
              <Select {...a} name="occasion" defaultValue="">
                <option value="">—</option>
                {OCCASIONS.map((o) => <option key={o} value={o}>{occasionLabels[o]}</option>)}
              </Select>
            )}
          </Field>
          <Field label="Catégorie" error={errors.category}>
            {(a) => (
              <Select {...a} name="category" defaultValue="">
                <option value="">—</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{categoryLabels[c]}</option>)}
              </Select>
            )}
          </Field>
        </div>
        <p className="text-xs text-text-muted">
          N&apos;ajoutez que de vraies réalisations Golden Cake : elles sont présentées comme telles sur le site.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <SubmitButton pending={pending || uploading}>Ajouter à la galerie</SubmitButton>
          <FormStatus state={state} />
        </div>
      </div>
    </form>
  );
}

export function GalleryItemActions({ id, published }: { id: string; published: boolean }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button
        variant="secondary"
        size="sm"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await setGalleryPublished(id, !published);
            setError(result.ok ? null : result.message);
          })
        }
      >
        {published ? "Masquer" : "Publier"}
      </Button>
      <DeleteButton action={() => deleteGalleryItem(id)} confirmText="Supprimer définitivement cette photo ?" />
      {error && <span role="alert" className="text-xs text-red-800">{error}</span>}
    </div>
  );
}
