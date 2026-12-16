"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Check, Download, Info, MessageCircle, Pencil, Printer, Share2, ShoppingBag, Sparkles, TriangleAlert } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import { AddedNotice, type AddResult } from "@/features/cart/added-notice";
import { randomId } from "@/features/cart/cart-logic";
import { useCartStore } from "@/features/cart/cart-store";
import { saveCartImage } from "@/features/cart/image-store";
import { OptionFields } from "@/features/catalog/option-fields";
import { computeUnitPrice, describeSelections, getDefaultSelections, hasProvisionalPricing } from "@/features/catalog/pricing";
import { buildSelectionSchema } from "@/features/catalog/selection-schema";
import { formatXOF } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { buildFittingWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import type { OptionSelections, Product } from "@/types/catalog";
import { buildConfiguratorMessage, configuratorPath, MAX_CONFIGURED_ITEMS, type ConfiguredItem } from "./configurator-message";
import { printLayout, topperPreviewLines, withConfiguratorOptions } from "./configurator-options";
import { assessPrintQuality } from "./image-validation";
import { ImageUpload } from "./image-upload";
import { releasePreparedImage, type PreparedImage } from "./prepare-image";
import { PrintPreview } from "./print-preview";
import { TopperPreview } from "./topper-preview";

/* ─── État d'une création en cours ─────────────────────────────── */

export type Draft = {
  selections: OptionSelections;
  quantity: number;
  image: PreparedImage | null;
  rights: boolean;
};

export const newDraft = (product: Product): Draft => ({
  selections: getDefaultSelections(product),
  quantity: 1,
  image: null,
  rights: false,
});

const isPrintProduct = (product: Product) => product.category === "impression-comestible";

/** Problème bloquant la commande d'une création, ou null. */
function draftProblem(product: Product, draft: Draft): "options" | "image" | "rights" | null {
  if (!buildSelectionSchema(product.options).safeParse(draft.selections).success) return "options";
  if (isPrintProduct(product) && !draft.image) return "image";
  if (isPrintProduct(product) && !draft.rights) return "rights";
  return null;
}

const groups = [
  { category: "cake-topper", title: "Cake toppers", icon: Sparkles },
  { category: "impression-comestible", title: "Impressions comestibles A4", icon: Printer },
] as const;

function StepTitle({ id, step, children }: { id: string; step: number; children: React.ReactNode }) {
  return (
    <h2 id={id} className="flex scroll-mt-28 items-center gap-3 font-display text-2xl">
      <span aria-hidden="true" className="flex size-9 shrink-0 items-center justify-center rounded-full bg-gold font-sans text-sm font-medium text-chocolate">
        {step}
      </span>
      <span>
        <span className="sr-only">Étape {step} : </span>
        {children}
      </span>
    </h2>
  );
}

/* ─── Étape 1 : choix (multiple) des créations ─────────────────── */

function ProductPicker({
  products,
  selected,
  onToggle,
}: {
  products: Product[];
  selected: string[];
  onToggle: (slug: string) => void;
}) {
  const full = selected.length >= MAX_CONFIGURED_ITEMS;
  return (
    <section aria-labelledby="step-produit" className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <StepTitle id="step-produit" step={1}>
          Choisissez vos créations
        </StepTitle>
        <p className="text-sm text-text-muted">
          Sélectionnez une ou plusieurs créations : chacune se personnalise séparément, puis tout est commandé en une
          fois.{" "}
          <span aria-live="polite" className="font-medium text-chocolate">
            {selected.length} sélectionnée{selected.length > 1 ? "s" : ""}.
          </span>
        </p>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        {groups.map(({ category, title, icon: Icon }) => (
          <fieldset key={category} className="flex flex-col gap-3">
            <legend className="mb-3 flex items-center gap-2 text-sm font-medium tracking-wide uppercase">
              <Icon className="size-4" aria-hidden="true" /> {title}
            </legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {products
                .filter((p) => p.category === category)
                .map((p) => {
                  const checked = selected.includes(p.slug);
                  const locked = checked && selected.length === 1;
                  return (
                    <label key={p.slug} className={cn("cursor-pointer", locked && "cursor-default")}>
                      <input
                        type="checkbox"
                        value={p.slug}
                        checked={checked}
                        disabled={locked || (!checked && full)}
                        onChange={() => onToggle(p.slug)}
                        className="peer sr-only"
                        aria-describedby={locked ? "picker-last" : undefined}
                      />
                      <span className="flex h-full items-start gap-3 rounded-2xl border border-sand bg-ivory px-4 py-3 text-sm transition-colors peer-checked:border-chocolate peer-checked:bg-rose peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-chocolate hover:border-chocolate/40 peer-disabled:hover:border-sand">
                        <span
                          aria-hidden="true"
                          className={cn(
                            "mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border",
                            checked ? "border-chocolate bg-chocolate text-ivory" : "border-chocolate/40 bg-ivory",
                          )}
                        >
                          {checked && <Check className="size-3.5" strokeWidth={3} />}
                        </span>
                        <span className="flex flex-col gap-0.5">
                          <span className="font-medium">{p.name}</span>
                          <span className="text-xs text-text-muted">
                            dès {formatXOF(p.basePrice)}
                            {p.priceIsProvisional && " · provisoire"}
                          </span>
                        </span>
                      </span>
                    </label>
                  );
                })}
            </div>
          </fieldset>
        ))}
      </div>
      <p id="picker-last" className="sr-only">
        Au moins une création doit rester sélectionnée.
      </p>
    </section>
  );
}

/* ─── Étape 2 : personnalisation d'une création ────────────────── */

type WorkspaceProps = {
  product: Product;
  draft: Draft;
  onSelections: (values: OptionSelections) => void;
  onImage: (image: PreparedImage | null) => void;
  onRights: (value: boolean) => void;
  /** Incrémenté quand une commande échoue : affiche les erreurs de cette création. */
  validateToken: number;
};

function Workspace({ product, draft, onSelections, onImage, onRights, validateToken }: WorkspaceProps) {
  const isPrint = isPrintProduct(product);
  const schema = useMemo(() => buildSelectionSchema(product.options), [product.options]);
  const {
    register,
    control,
    trigger,
    subscribe,
    formState: { errors },
  } = useForm<OptionSelections>({
    resolver: zodResolver(schema),
    defaultValues: draft.selections,
    mode: "onTouched",
  });
  const selections = useWatch({ control }) as OptionSelections;

  // Remonte chaque modification : la création est conservée en changeant d'onglet.
  useEffect(
    () =>
      subscribe({
        formState: { values: true },
        callback: ({ values }) => onSelections(values),
      }),
    [subscribe, onSelections],
  );

  // Après une tentative de commande, affiche les erreurs des champs.
  useEffect(() => {
    if (validateToken > 0) void trigger();
  }, [validateToken, trigger]);

  const { orientation, fit } = printLayout(selections);
  const example = !isPrint && topperPreviewLines(product, selections).isExample;
  const imageError =
    validateToken > 0 && isPrint
      ? !draft.image
        ? "Ajoutez votre image pour commander cette impression."
        : !draft.rights
          ? "Merci de certifier que vous disposez des droits sur l'image."
          : null
      : null;

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate className="grid gap-8 lg:grid-cols-2 lg:gap-14">
      {/* Aperçu : collé en haut de l'écran pendant la saisie */}
      <div className="sticky top-[4.5rem] z-10 -mx-4 flex flex-col gap-2 bg-cream/95 px-4 pt-2 pb-3 backdrop-blur sm:-mx-6 sm:px-6 lg:top-24 lg:mx-0 lg:self-start lg:bg-transparent lg:p-0 lg:backdrop-blur-none">
        <div className="mx-auto w-full max-w-[min(100%,27svh)] rounded-card border border-sand bg-ivory p-2 shadow-soft lg:max-w-none lg:p-3">
          {isPrint ? (
            <PrintPreview imageUrl={draft.image?.url ?? null} orientation={orientation} fit={fit} text={selections.texte ?? ""} />
          ) : (
            <TopperPreview product={product} selections={selections} />
          )}
        </div>
        <p className="text-center text-[0.7rem] text-text-muted sm:text-xs" aria-live="polite">
          {example ? "Exemple affiché — saisissez votre texte pour le voir sur le topper. " : ""}
          Aperçu indicatif : le rendu réel peut différer.
        </p>
      </div>

      <div className="flex flex-col gap-10">
        <div className="flex flex-col gap-7">
          <OptionFields options={product.options} register={register} errors={errors} />
        </div>

        {isPrint && (
          <section aria-labelledby={`image-${product.slug}`} className="flex flex-col gap-5">
            <h3 id={`image-${product.slug}`} className="font-display text-xl">
              Votre image
            </h3>
            <ImageUpload
              image={draft.image}
              onImage={onImage}
              rights={draft.rights}
              onRights={onRights}
              orientation={orientation}
              fit={fit}
              error={imageError}
            />
          </section>
        )}
      </div>
    </form>
  );
}

/* ─── Configurateur ────────────────────────────────────────────── */

/** Configurateur : choix d'une ou plusieurs créations, personnalisation avec aperçu, commande groupée. */
export function Configurator({
  products,
  initialSlugs,
  initialDrafts,
  editItemId,
}: {
  products: Product[];
  initialSlugs: string[];
  /** Créations pré-remplies (modification d'un article du panier). */
  initialDrafts?: Record<string, Draft>;
  /** Article du panier en cours de modification : une seule création, bouton « Mettre à jour ». */
  editItemId?: string;
}) {
  const router = useRouter();
  const addItems = useCartStore((s) => s.add);
  const updateItem = useCartStore((s) => s.update);
  const editedItem = useCartStore((s) => (editItemId ? s.items.find((i) => i.id === editItemId) : undefined));
  const [added, setAdded] = useState<AddResult | null>(null);
  const [saving, setSaving] = useState(false);
  const catalog = useMemo(() => new Map(products.map((p) => [p.slug, withConfiguratorOptions(p)])), [products]);
  const [selected, setSelected] = useState<string[]>(() => {
    const valid = initialSlugs.filter((s) => catalog.has(s));
    return valid.length > 0 ? valid : products[0] ? [products[0].slug] : [];
  });
  const [active, setActive] = useState(selected[0] ?? "");
  const [drafts, setDrafts] = useState<Record<string, Draft>>(() =>
    Object.fromEntries(selected.map((slug) => [slug, initialDrafts?.[slug] ?? newDraft(catalog.get(slug)!)])),
  );
  const [validateToken, setValidateToken] = useState(0);
  const [orderError, setOrderError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [popupBlocked, setPopupBlocked] = useState<string | null>(null);

  // Libère les images locales en quittant la page.
  const draftsRef = useRef(drafts);
  useEffect(() => {
    draftsRef.current = drafts;
  }, [drafts]);
  useEffect(() => () => Object.values(draftsRef.current).forEach((d) => releasePreparedImage(d.image)), []);

  const updateDraft = useCallback((slug: string, patch: Partial<Draft>) => {
    setDrafts((all) => (all[slug] ? { ...all, [slug]: { ...all[slug], ...patch } } : all));
    setSent(false);
  }, []);
  const onSelections = useCallback((values: OptionSelections) => updateDraft(active, { selections: values }), [active, updateDraft]);

  function syncUrl(slugs: string[]) {
    window.history.replaceState(null, "", configuratorPath(slugs));
  }

  function toggle(slug: string) {
    const product = catalog.get(slug);
    if (!product) return;
    if (selected.includes(slug)) {
      if (selected.length === 1) return;
      const next = selected.filter((s) => s !== slug);
      releasePreparedImage(drafts[slug]?.image ?? null);
      setDrafts((all) => Object.fromEntries(Object.entries(all).filter(([key]) => key !== slug)));
      setSelected(next);
      if (active === slug) setActive(next[0]);
      syncUrl(next);
    } else {
      if (selected.length >= MAX_CONFIGURED_ITEMS) return;
      const next = [...selected, slug];
      setDrafts((all) => ({ ...all, [slug]: newDraft(product) }));
      setSelected(next);
      setActive(slug); // on ouvre directement la nouvelle création
      syncUrl(next);
    }
    setOrderError(null);
    setSent(false);
  }

  function setImage(slug: string, image: PreparedImage | null) {
    const previous = drafts[slug]?.image;
    if (previous && previous !== image) releasePreparedImage(previous);
    updateDraft(slug, { image, rights: false }); // la certification porte sur une image précise
  }

  function onTabKey(e: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const next = (index + (e.key === "ArrowRight" ? 1 : -1) + selected.length) % selected.length;
    setActive(selected[next]);
    document.getElementById(`tab-${selected[next]}`)?.focus();
  }

  const items = selected
    .map((slug) => {
      const product = catalog.get(slug);
      const draft = drafts[slug];
      if (!product || !draft) return null;
      return { slug, product, draft, unitPrice: computeUnitPrice(product, draft.selections), problem: draftProblem(product, draft) };
    })
    .filter((x) => x !== null);
  const total = items.reduce((sum, i) => sum + i.unitPrice * i.draft.quantity, 0);
  const provisional = items.some((i) => hasProvisionalPricing(i.product));
  const whatsappReady = Boolean(siteConfig.contact.whatsapp);
  const activeItem = items.find((i) => i.slug === active) ?? items[0];
  const printsWithImage = items.filter((i) => i.draft.image);

  /** Vérifie toutes les créations ; sinon ouvre la première incomplète et explique quoi faire. */
  function ensureComplete(): boolean {
    const incomplete = items.find((i) => i.problem);
    if (incomplete) {
      setActive(incomplete.slug);
      setValidateToken((t) => t + 1);
      setOrderError(
        incomplete.problem === "options"
          ? `« ${incomplete.product.name} » est incomplète : vérifiez les champs signalés.`
          : incomplete.problem === "image"
            ? `Ajoutez l'image de « ${incomplete.product.name} ».`
            : `Certifiez vos droits sur l'image de « ${incomplete.product.name} ».`,
      );
      document.getElementById("step-perso")?.scrollIntoView({ behavior: "smooth", block: "start" });
      return false;
    }
    setOrderError(null);
    return true;
  }

  /** Enregistre l'image localement pour le panier ; renvoie son identifiant (ou undefined). */
  async function storeImage(image: PreparedImage | null): Promise<string | undefined> {
    if (!image) return undefined;
    const imageId = randomId();
    const ok = await saveCartImage(imageId, {
      blob: image.file,
      type: image.file.type,
      width: image.width,
      height: image.height,
      originalName: image.originalName,
    });
    return ok ? imageId : undefined;
  }

  async function addToCart() {
    if (!ensureComplete()) return;
    setSaving(true);
    try {
      const entries = await Promise.all(
        items.map(async ({ product, draft }) => ({
          slug: product.slug,
          selections: buildSelectionSchema(product.options).parse(draft.selections) as OptionSelections,
          quantity: draft.quantity,
          imageId: await storeImage(draft.image),
        })),
      );
      const ids = addItems(entries);
      setAdded((prev) => ({ requested: entries.length, added: ids.length, at: (prev?.at ?? 0) + 1 }));
    } finally {
      setSaving(false);
    }
  }

  async function updateCart() {
    if (!editItemId || !editedItem || !ensureComplete()) return;
    const [{ product, draft }] = items;
    setSaving(true);
    try {
      const unchangedImage = initialDrafts?.[product.slug]?.image === draft.image;
      const imageId = unchangedImage ? editedItem.imageId : await storeImage(draft.image);
      updateItem(editItemId, {
        selections: buildSelectionSchema(product.options).parse(draft.selections) as OptionSelections,
        quantity: draft.quantity,
        imageId,
      });
      router.push("/panier");
    } finally {
      setSaving(false);
    }
  }

  function order() {
    if (!ensureComplete()) return;
    const configured: ConfiguredItem[] = items.map(({ product, draft, unitPrice }) => {
      const selections = buildSelectionSchema(product.options).parse(draft.selections) as OptionSelections;
      const layout = printLayout(selections);
      return {
        product,
        selections,
        quantity: draft.quantity,
        unitPrice,
        image: draft.image
          ? { width: draft.image.width, height: draft.image.height, quality: assessPrintQuality(draft.image, layout.orientation, layout.fit) }
          : null,
      };
    });
    const url = buildFittingWhatsAppUrl(siteConfig.contact.whatsapp, (format) =>
      buildConfiguratorMessage({ items: configured, provisionalPrice: provisional, siteUrl: siteConfig.url, format }),
    );
    if (!url) return;
    setPopupBlocked(openWhatsApp(url) ? null : url);
    setSent(true);
  }

  async function shareImage(image: PreparedImage) {
    try {
      await navigator.share({ files: [image.file], title: "Image pour Golden Cake" });
    } catch {
      // Partage annulé : rien à faire.
    }
  }
  const canShareFiles = (image: PreparedImage) =>
    typeof navigator !== "undefined" && Boolean(navigator.canShare?.({ files: [image.file] }));

  if (!activeItem) {
    return <p className="text-text-muted">Aucun produit n&apos;est disponible pour le moment.</p>;
  }

  return (
    <div className="flex flex-col gap-16">
      {editItemId ? (
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-gold bg-ivory px-5 py-4 text-sm">
          <Pencil className="size-4" aria-hidden="true" />
          <span>Vous modifiez un article de votre panier.</span>
          <Link href="/panier" className="font-medium underline decoration-gold underline-offset-4">
            Retour au panier sans modifier
          </Link>
        </p>
      ) : (
        <ProductPicker products={products} selected={selected} onToggle={toggle} />
      )}

      {/* Étape 2 : personnalisation, un onglet par création */}
      <section aria-labelledby="step-perso" className="flex flex-col gap-6">
        <StepTitle id="step-perso" step={editItemId ? 1 : 2}>
          Personnalisez {items.length > 1 ? "chaque création" : "votre création"}
        </StepTitle>

        {/* Visible là où la page remonte quand une création est incomplète. */}
        {orderError && (
          <p role="alert" className="flex items-start gap-3 rounded-2xl border border-red-800/30 bg-red-50 p-4 text-sm font-medium text-red-900">
            <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            <span>
              {orderError} Rien n&apos;a encore été ajouté au panier : complétez puis cliquez à nouveau.
            </span>
          </p>
        )}

        {items.length > 1 && (
          <div role="tablist" aria-label="Créations sélectionnées" className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-1">
            {items.map((item, index) => {
              const isActive = item.slug === activeItem.slug;
              const flagged = validateToken > 0 && item.problem;
              return (
                <button
                  key={item.slug}
                  id={`tab-${item.slug}`}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  aria-controls="panel-creation"
                  tabIndex={isActive ? 0 : -1}
                  onClick={() => setActive(item.slug)}
                  onKeyDown={(e) => onTabKey(e, index)}
                  className={cn(
                    "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm whitespace-nowrap transition-colors",
                    isActive ? "border-chocolate bg-chocolate text-ivory" : "border-sand bg-ivory hover:border-chocolate/40",
                  )}
                >
                  <span>
                    {index + 1}. {item.product.name}
                  </span>
                  {flagged && (
                    <TriangleAlert className={cn("size-4", isActive ? "text-pink" : "text-red-800")} aria-label="incomplète" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        <div role={items.length > 1 ? "tabpanel" : undefined} id="panel-creation" aria-labelledby={items.length > 1 ? `tab-${activeItem.slug}` : undefined}>
          {items.length > 1 && <p className="mb-6 font-display text-xl">{activeItem.product.name}</p>}
          <Workspace
            key={activeItem.slug}
            product={activeItem.product}
            draft={activeItem.draft}
            onSelections={onSelections}
            onImage={(image) => setImage(activeItem.slug, image)}
            onRights={(rights) => updateDraft(activeItem.slug, { rights })}
            validateToken={validateToken}
          />
        </div>
      </section>

      {/* Étape 3 : récapitulatif et commande groupée */}
      <section aria-labelledby="step-commande" className="flex flex-col gap-6">
        <StepTitle id="step-commande" step={editItemId ? 2 : 3}>
          Récapitulatif de la commande
        </StepTitle>

        <div className="flex flex-col gap-6 rounded-card border border-sand bg-ivory p-5 sm:p-7">
          <ul className="flex flex-col divide-y divide-sand">
            {items.map((item, index) => (
              <li key={item.slug} className="flex flex-col gap-4 py-5 first:pt-0 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex min-w-0 flex-col gap-1.5">
                  <p className="font-medium">
                    {index + 1}. {item.product.name}
                    {item.problem && <span className="ml-2 text-xs font-normal text-text-muted italic">(à compléter)</span>}
                  </p>
                  <p className="text-xs leading-relaxed break-words text-text-muted">
                    {describeSelections(item.product, item.draft.selections)
                      .map(([, value]) => value)
                      .join(" · ")}
                    {isPrintProduct(item.product) && ` · ${item.draft.image ? `image ${item.draft.image.width} × ${item.draft.image.height} px` : "image à ajouter"}`}
                  </p>
                  {items.length > 1 && item.slug !== activeItem.slug && (
                    <button
                      type="button"
                      onClick={() => {
                        setActive(item.slug);
                        document.getElementById("step-perso")?.scrollIntoView({ behavior: "smooth", block: "start" });
                      }}
                      className="inline-flex w-fit items-center gap-1.5 text-xs underline decoration-gold underline-offset-4 hover:decoration-chocolate"
                    >
                      <Pencil className="size-3.5" aria-hidden="true" /> Modifier
                    </button>
                  )}
                </div>
                <div className="flex items-center justify-between gap-5 sm:justify-end">
                  <QuantityInput value={item.draft.quantity} onChange={(quantity) => updateDraft(item.slug, { quantity })} />
                  <p className="min-w-28 text-right">
                    <span className="block font-display text-xl">{formatXOF(item.unitPrice * item.draft.quantity)}</span>
                    {item.draft.quantity > 1 && <span className="text-xs text-text-muted">{formatXOF(item.unitPrice)} / unité</span>}
                  </p>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex items-end justify-between gap-4 border-t border-sand pt-5" aria-live="polite">
            <p className="text-sm text-text-muted">
              Total estimé · {items.length} création{items.length > 1 ? "s" : ""}
            </p>
            <p className="font-display text-3xl">{formatXOF(total)}</p>
          </div>
          {provisional && (
            <p className="-mt-3 text-xs text-text-muted italic">
              Prix provisoires, à confirmer par Golden Cake lors de la validation de la commande.
            </p>
          )}

          <p className="flex gap-3 rounded-2xl bg-rose/50 p-4 text-xs leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            L&apos;aperçu est une simulation à l&apos;écran. Il ne garantit pas exactement le rendu de la création physique :
            les couleurs de votre écran, la matière (carton, papier comestible), l&apos;impression et la découpe peuvent
            produire de légères différences. Golden Cake vous confirme les détails avant fabrication.
          </p>

          {orderError && (
            <p className="flex items-start gap-2 text-sm font-medium text-red-800">
              <TriangleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              {orderError}
            </p>
          )}

          <div className="flex flex-col gap-3">
            {editItemId ? (
              <Button type="button" size="lg" onClick={updateCart} disabled={saving || !editedItem}>
                <ShoppingBag className="size-4" aria-hidden="true" />
                Mettre à jour le panier
              </Button>
            ) : (
              <>
                <Button type="button" size="lg" onClick={addToCart} disabled={saving}>
                  <ShoppingBag className="size-4" aria-hidden="true" />
                  {items.length > 1 ? `Ajouter les ${items.length} créations au panier` : "Ajouter au panier"}
                </Button>
                {whatsappReady ? (
                  <Button type="button" variant="dark" size="lg" onClick={order}>
                    <MessageCircle className="size-4" aria-hidden="true" />
                    Commander directement sur WhatsApp
                  </Button>
                ) : (
                  <p className="text-sm text-text-muted">Commande WhatsApp indisponible (numéro non configuré).</p>
                )}
                <AddedNotice result={added} />
              </>
            )}
            {popupBlocked && (
              <p role="status" className="text-center text-sm">
                Votre navigateur a bloqué l&apos;ouverture.{" "}
                <a href={popupBlocked} target="_blank" rel="noopener noreferrer" className="underline">
                  Ouvrir WhatsApp
                </a>
              </p>
            )}
          </div>

          {sent && printsWithImage.length > 0 && (
            <div role="status" className="flex flex-col gap-3 rounded-2xl border border-gold bg-cream p-4 text-sm">
              <p className="font-medium">
                Dernière étape : envoyez {printsWithImage.length > 1 ? "vos images" : "votre image"} dans la conversation
                WhatsApp.
              </p>
              <p className="text-text-muted">
                WhatsApp ne permet pas de joindre un fichier automatiquement depuis un site. Enregistrez chaque image
                préparée (ou partagez-la directement), puis joignez-la à la conversation.
              </p>
              <ul className="flex flex-col gap-2">
                {printsWithImage.map(({ slug, product, draft }) =>
                  draft.image ? (
                    <li key={slug} className="flex flex-wrap items-center gap-2">
                      <span className="mr-2 font-medium">{product.name}</span>
                      {canShareFiles(draft.image) && (
                        <Button type="button" variant="primary" size="sm" onClick={() => draft.image && shareImage(draft.image)}>
                          <Share2 className="size-4" aria-hidden="true" /> Partager
                        </Button>
                      )}
                      <a
                        href={draft.image.url}
                        download={`${product.slug}.${draft.image.file.type === "image/png" ? "png" : "jpg"}`}
                        className="inline-flex h-9 items-center gap-2 rounded-full border border-chocolate/30 px-4 text-sm font-medium hover:border-chocolate"
                      >
                        <Download className="size-4" aria-hidden="true" /> Enregistrer
                      </a>
                    </li>
                  ) : null,
                )}
              </ul>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
