"use client";

import Image from "next/image";
import { useState, type ChangeEvent } from "react";
import { Card, CardBody } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { categoryLabels, occasionLabels } from "@/features/catalog/constants";
import { defaultFields, fieldPresetIds, fieldPresets } from "@/features/catalog/fields";
import { IMAGE_RULES } from "@/features/configurator/image-validation";
import { illustrations, type IllustrationKey } from "@/lib/illustrations";
import { buckets } from "@/lib/supabase/env";
import type { ProductCategory } from "@/types/catalog";
import { saveProduct } from "../actions/products";
import { CATEGORIES, OCCASIONS } from "../schemas";
import { removePublicPhoto, uploadPublicPhoto } from "../upload";
import { Checkbox, FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export type ProductFormValues = {
  id: string;
  name: string;
  slug: string;
  category: ProductCategory;
  short_description: string;
  description: string;
  details: string[];
  occasions: string[];
  fields: string[];
  base_price: number;
  price_is_provisional: boolean;
  illustration: string;
  photo_path: string | null;
  photo_url: string | null;
  featured: boolean;
  published: boolean;
  available: boolean;
  sort_order: number;
};

const illustrationKeys = Object.keys(illustrations) as IllustrationKey[];

export function ProductForm({ product, created }: { product: ProductFormValues | null; created?: boolean }) {
  const { state, onSubmit, pending, errors } = useAdminForm(saveProduct.bind(null, product?.id ?? null));
  const [category, setCategory] = useState<ProductCategory>(product?.category ?? "cake-topper");
  const [illustration, setIllustration] = useState<string>(product?.illustration ?? "gateauRoseBlanc");
  const [photo, setPhoto] = useState(product?.photo_path ? { path: product.photo_path, url: product.photo_url } : null);
  const [uploading, setUploading] = useState(false);
  const [photoError, setPhotoError] = useState<string | null>(null);

  const initialFields = category === product?.category ? product.fields : defaultFields[category];
  const categoryFields = fieldPresetIds.filter((id) =>
    (fieldPresets[id].categories as readonly ProductCategory[]).includes(category),
  );
  const illustrationPreview = illustrations[illustration as IllustrationKey];

  /** Une photo envoyée pendant cette édition mais remplacée/retirée est supprimée. */
  async function discardUnsaved(path: string | undefined) {
    if (path && path !== product?.photo_path) await removePublicPhoto(buckets.productImages, path);
  }

  async function onPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    setUploading(true);
    setPhotoError(null);
    try {
      const uploaded = await uploadPublicPhoto(buckets.productImages, "products", file);
      await discardUnsaved(photo?.path);
      setPhoto({ path: uploaded.path, url: uploaded.url });
    } catch (error) {
      setPhotoError(error instanceof Error ? error.message : "Envoi impossible.");
    } finally {
      setUploading(false);
    }
  }

  async function removePhoto() {
    await discardUnsaved(photo?.path);
    setPhoto(null);
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 xl:grid-cols-[1fr_340px]" noValidate>
      <div className="flex flex-col gap-6">
        {created && !state && <FormStatus state={{ ok: true, message: "Produit créé." }} />}
        <Card>
          <CardBody className="flex flex-col gap-4">
            <h2 className="font-display text-xl">Présentation</h2>
            <Field label="Nom du produit" error={errors.name} required>
              {(a) => <Input {...a} name="name" defaultValue={product?.name} required maxLength={120} />}
            </Field>
            <Field
              label="Identifiant d'URL"
              hint="Laissez vide pour le générer depuis le nom. Le modifier change l'adresse de la page produit."
              error={errors.slug}
            >
              {(a) => <Input {...a} name="slug" defaultValue={product?.slug} maxLength={80} />}
            </Field>
            <Field label="Catégorie" error={errors.category}>
              {(a) => (
                <Select {...a} name="category" value={category} onChange={(e) => setCategory(e.target.value as ProductCategory)}>
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{categoryLabels[c]}</option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Description courte" hint="Affichée sur les cartes du catalogue." error={errors.shortDescription}>
              {(a) => <Textarea {...a} name="shortDescription" defaultValue={product?.short_description} maxLength={300} className="min-h-20" />}
            </Field>
            <Field label="Description complète" error={errors.description}>
              {(a) => <Textarea {...a} name="description" defaultValue={product?.description} maxLength={2000} />}
            </Field>
            <Field label="Points clés" hint="Un point par ligne (12 au maximum)." error={errors.details}>
              {(a) => <Textarea {...a} name="details" defaultValue={product?.details.join("\n")} maxLength={2400} />}
            </Field>
            <fieldset className="flex flex-col gap-2">
              <legend className="mb-1 text-sm font-medium">Occasions</legend>
              <div className="grid gap-2 sm:grid-cols-3">
                {OCCASIONS.map((o) => (
                  <Checkbox key={o} name="occasions" value={o} label={occasionLabels[o]} defaultChecked={product?.occasions.includes(o)} />
                ))}
              </div>
            </fieldset>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-col gap-4">
            <h2 className="font-display text-xl">Personnalisation demandée au client</h2>
            <fieldset key={category} className="grid gap-2 sm:grid-cols-2">
              <legend className="sr-only">Champs de personnalisation</legend>
              {categoryFields.map((id) => (
                <Checkbox key={id} name="fields" value={id} label={fieldPresets[id].label} defaultChecked={initialFields.includes(id)} />
              ))}
            </fieldset>
            {category === "cake-topper" && (
              <p className="text-xs text-text-muted">
                Le matériau, la dimension, la couleur, le motif et la finition sont proposés automatiquement pour
                tous les toppers. Leurs suppléments se règlent dans « Suppléments ».
              </p>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="flex flex-col gap-6">
        <Card>
          <CardBody className="flex flex-col gap-4">
            <h2 className="font-display text-xl">Publication</h2>
            <Checkbox name="published" label="Publié sur le site" defaultChecked={product?.published ?? false} />
            <Checkbox name="available" label="Disponible à la commande" defaultChecked={product?.available ?? true} />
            <Checkbox name="featured" label="Mis en avant sur l'accueil" defaultChecked={product?.featured ?? false} />
            <Field label="Ordre d'affichage" hint="Les plus petits nombres s'affichent en premier." error={errors.sortOrder}>
              {(a) => <Input {...a} name="sortOrder" type="number" inputMode="numeric" defaultValue={product?.sort_order ?? 0} />}
            </Field>
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-col gap-4">
            <h2 className="font-display text-xl">Prix</h2>
            <Field label="Prix de base (FCFA)" hint="Hors suppléments d'options." error={errors.basePrice} required>
              {(a) => <Input {...a} name="basePrice" type="number" inputMode="numeric" min={0} defaultValue={product?.base_price ?? 0} />}
            </Field>
            <Checkbox
              name="priceIsProvisional"
              label="Prix provisoire"
              hint="Le site affiche alors « prix indicatif, confirmé à la commande »."
              defaultChecked={product?.price_is_provisional ?? true}
            />
          </CardBody>
        </Card>

        <Card>
          <CardBody className="flex flex-col gap-4">
            <h2 className="font-display text-xl">Photo</h2>
            <input type="hidden" name="photoPath" value={photo?.path ?? ""} />
            {photo?.url ? (
              <div className="flex flex-col gap-2">
                {/* eslint-disable-next-line @next/next/no-img-element -- photo du stockage Supabase */}
                <img src={photo.url} alt="Photo du produit" className="aspect-square w-full rounded-xl border border-sand object-cover" />
                <button type="button" onClick={removePhoto} className="self-start text-xs underline underline-offset-4">
                  Retirer la photo
                </button>
              </div>
            ) : (
              <p className="text-xs text-text-muted">
                Sans photo, le site affiche l&apos;image d&apos;illustration choisie ci-dessous, avec la mention
                « Image d&apos;illustration ».
              </p>
            )}
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              {photo ? "Remplacer la photo" : "Ajouter une photo"}
              <input
                type="file"
                accept={IMAGE_RULES.acceptAttribute}
                onChange={onPhoto}
                disabled={uploading}
                className="text-xs file:mr-3 file:rounded-full file:border-0 file:bg-gold file:px-4 file:py-2 file:text-chocolate"
              />
            </label>
            <p className="text-xs text-text-muted" role="status">
              {uploading ? "Préparation et envoi de la photo…" : "JPEG, PNG ou WebP, 400 px minimum. Les métadonnées (GPS…) sont supprimées."}
            </p>
            {(photoError || errors.photoPath) && <p role="alert" className="text-xs font-medium text-red-800">{photoError ?? errors.photoPath}</p>}

            <Field label="Image d'illustration (sans photo)" error={errors.illustration}>
              {(a) => (
                <Select {...a} name="illustration" value={illustration} onChange={(e) => setIllustration(e.target.value)}>
                  {illustrationKeys.map((k) => (
                    <option key={k} value={k}>{illustrations[k].alt.slice(0, 70)}</option>
                  ))}
                </Select>
              )}
            </Field>
            {illustrationPreview && (
              <Image src={illustrationPreview.src} alt="" sizes="340px" className="aspect-[4/3] w-full rounded-xl object-cover" />
            )}
          </CardBody>
        </Card>

        <div className="flex flex-col gap-3 xl:sticky xl:bottom-4">
          <FormStatus state={state} />
          <SubmitButton pending={pending || uploading}>{product ? "Enregistrer les modifications" : "Créer le produit"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
