"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, CheckCircle2, Download, Info, MessageCircle, Share2, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { useMemo, useRef, useState, useSyncExternalStore } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button, ButtonLink } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/form-controls";
import { cartTotals, resolveCartLines } from "@/features/cart/cart-logic";
import { useCartStore } from "@/features/cart/cart-store";
import { useCartImages, type LoadedCartImage } from "@/features/cart/use-cart-images";
import { hasProvisionalPricing } from "@/features/catalog/pricing";
import { useOrderHistory } from "@/features/orders/order-history";
import { formatXOF } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { cn } from "@/lib/utils";
import { buildFittingWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import type { Product } from "@/types/catalog";
import {
  buildCheckoutMessage,
  buildCheckoutSchema,
  createOrderReference,
  deliveryModes,
  formatFrShortDate,
  localISODate,
  maskFrDate,
  parseFrDate,
  paymentMethods,
  type CheckoutValues,
} from "./checkout";
import { forgetCustomer, loadCustomer, saveCustomer } from "./customer-memory";

const noSubscription = () => () => {};

const defaults: CheckoutValues = {
  name: "",
  phone: "",
  email: "",
  delivery: "retrait",
  address: "",
  city: "",
  date: "",
  payment: "wave",
  notes: "",
  consent: false,
};

function RadioCards<T extends string>({
  name,
  legend,
  options,
  register,
  error,
}: {
  name: "delivery" | "payment";
  legend: string;
  options: Record<T, string>;
  register: ReturnType<typeof useForm<CheckoutValues>>["register"];
  error?: string;
}) {
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-sm font-medium">{legend}</legend>
      <div className="flex flex-wrap gap-2">
        {(Object.entries(options) as [T, string][]).map(([value, label]) => (
          <label key={value} className="cursor-pointer">
            <input type="radio" value={value} className="peer sr-only" {...register(name)} />
            <span className="flex rounded-full border border-sand bg-ivory px-4 py-2 text-sm transition-colors peer-checked:border-chocolate peer-checked:bg-rose peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-chocolate hover:border-chocolate/40">
              {label}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-800">
          {error}
        </p>
      )}
    </fieldset>
  );
}

function ImageActions({ name, image }: { name: string; image: LoadedCartImage }) {
  const file = new File([image.blob], `${name}.${image.type === "image/png" ? "png" : "jpg"}`, { type: image.type });
  const canShare = typeof navigator !== "undefined" && Boolean(navigator.canShare?.({ files: [file] }));
  return (
    <li className="flex flex-wrap items-center gap-2">
      <span className="mr-2 font-medium">{name}</span>
      {canShare && (
        <Button
          type="button"
          size="sm"
          onClick={() => navigator.share({ files: [file], title: "Image pour Golden Cake" }).catch(() => undefined)}
        >
          <Share2 className="size-4" aria-hidden="true" /> Partager
        </Button>
      )}
      <a
        href={image.url}
        download={file.name}
        className="inline-flex h-9 items-center gap-2 rounded-full border border-chocolate/30 px-4 text-sm font-medium hover:border-chocolate"
      >
        <Download className="size-4" aria-hidden="true" /> Enregistrer
      </a>
    </li>
  );
}

export function CheckoutView({ products }: { products: Product[] }) {
  const hydrated = useCartStore((s) => s.hydrated);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  // Date du jour lue uniquement dans le navigateur (jamais pendant le pré-rendu serveur).
  const today = useSyncExternalStore(noSubscription, () => localISODate(new Date()), () => "");
  const schema = useMemo(() => buildCheckoutSchema(today), [today]);
  const images = useCartImages(items.map((i) => i.imageId).filter((id): id is string => Boolean(id)));
  const [sent, setSent] = useState<{ reference: string; url: string; blocked: boolean } | null>(null);
  const [cleared, setCleared] = useState(false);
  // Coordonnées mémorisées (uniquement si le client l'a demandé lors d'une commande précédente).
  const [saved] = useState(loadCustomer);
  const [remember, setRemember] = useState(saved !== null);
  const [forgotten, setForgotten] = useState(false);
  const recordOrder = useOrderHistory((s) => s.record);

  const {
    register,
    handleSubmit,
    control,
    setValue,
    getValues,
    reset,
    formState: { errors },
  } = useForm<CheckoutValues>({
    resolver: zodResolver(schema),
    defaultValues: saved ? { ...defaults, ...saved } : defaults,
    mode: "onTouched",
  });
  const delivery = useWatch({ control, name: "delivery" });
  const dateField = register("date");
  const pickerRef = useRef<HTMLInputElement>(null);

  function openPicker() {
    const picker = pickerRef.current;
    if (!picker) return;
    const current = parseFrDate(getValues("date"));
    if (current) picker.value = current;
    try {
      picker.showPicker();
    } catch {
      picker.focus(); // navigateurs sans showPicker()
    }
  }

  const lines = useMemo(() => resolveCartLines(items, products), [items, products]);
  const totals = cartTotals(lines);
  const provisional = totals.orderable.some((l) => l.product && hasProvisionalPricing(l.product));
  const whatsappReady = Boolean(siteConfig.contact.whatsapp);

  const submit = handleSubmit((values) => {
    const now = new Date();
    const reference = createOrderReference(now);
    const imageCount = lines.filter((l) => l.item.imageId && images[l.item.imageId]).length;
    const url = buildFittingWhatsAppUrl(siteConfig.contact.whatsapp, (format) =>
      buildCheckoutMessage({ reference, values, lines: totals.orderable, provisionalPrice: provisional, imageCount, format }),
    );
    if (!url) return;
    if (remember) saveCustomer(values);
    else forgetCustomer();
    recordOrder({
      reference,
      sentAt: now.getTime(),
      total: totals.subtotal,
      provisional,
      items: totals.orderable.map((l) => ({ name: l.product?.name ?? l.item.slug, quantity: l.item.quantity })),
    });
    setSent({ reference, url, blocked: !openWhatsApp(url) });
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  if (cleared) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-card border border-sand bg-ivory px-6 py-16 text-center">
        <CheckCircle2 className="size-10 text-[#2E6B34]" strokeWidth={1.4} aria-hidden="true" />
        <h2 className="font-display text-3xl">Merci pour votre commande !</h2>
        <p className="max-w-lg text-text-muted">
          Golden Cake vous recontacte sur WhatsApp pour confirmer les détails, le délai et le paiement.
        </p>
        <ButtonLink href="/">Retour à l&apos;accueil</ButtonLink>
      </div>
    );
  }

  if (!hydrated) return <div aria-hidden="true" className="h-96 animate-pulse rounded-card bg-sand/40" />;

  if (items.length === 0) {
    return (
      <div className="flex flex-col items-center gap-5 rounded-card border border-sand bg-ivory px-6 py-16 text-center">
        <p className="font-display text-2xl">Votre panier est vide.</p>
        <ButtonLink href="/personnalisation">Créer une création</ButtonLink>
      </div>
    );
  }

  if (totals.blocked > 0) {
    return (
      <p className="flex items-start gap-2 rounded-card border border-sand bg-ivory p-6">
        <TriangleAlert className="mt-0.5 size-5 shrink-0 text-red-800" aria-hidden="true" />
        <span>
          Certains articles de votre panier sont à corriger.{" "}
          <Link href="/panier" className="font-medium underline decoration-gold underline-offset-4">
            Retourner au panier
          </Link>
        </span>
      </p>
    );
  }

  const printImages = totals.orderable
    .map((l) => (l.item.imageId && l.product ? { id: l.item.id, name: l.product.name, image: images[l.item.imageId] } : null))
    .filter((x): x is { id: string; name: string; image: LoadedCartImage } => Boolean(x?.image));

  if (sent) {
    return (
      <section aria-labelledby="sent-title" className="flex flex-col gap-6 rounded-card border border-gold bg-ivory p-6 sm:p-10">
        <div className="flex flex-col gap-2">
          <p className="text-sm tracking-widest uppercase">Référence {sent.reference}</p>
          <h2 id="sent-title" className="font-display text-3xl">
            Votre commande est prête dans WhatsApp
          </h2>
        </div>
        <ol className="flex flex-col gap-5 text-sm leading-relaxed">
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold font-medium">1</span>
            <div className="flex flex-col gap-2">
              <p>
                Dans WhatsApp, vérifiez le message puis appuyez sur <strong>Envoyer</strong>. La commande n&apos;est
                transmise à Golden Cake qu&apos;à ce moment-là.
              </p>
              <a href={sent.url} target="_blank" rel="noopener noreferrer" className="w-fit font-medium underline decoration-gold underline-offset-4">
                {sent.blocked ? "Ouvrir WhatsApp (votre navigateur a bloqué l'ouverture)" : "Rouvrir WhatsApp"}
              </a>
            </div>
          </li>
          {printImages.length > 0 && (
            <li className="flex gap-3">
              <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold font-medium">2</span>
              <div className="flex flex-col gap-3">
                <p>
                  Joignez {printImages.length > 1 ? "vos images" : "votre image"} à la conversation (WhatsApp ne permet pas
                  de les joindre automatiquement depuis un site).
                </p>
                <ul className="flex flex-col gap-2">
                  {printImages.map((p) => (
                    <ImageActions key={p.id} name={p.name} image={p.image} />
                  ))}
                </ul>
              </div>
            </li>
          )}
          <li className="flex gap-3">
            <span className="flex size-7 shrink-0 items-center justify-center rounded-full bg-gold font-medium">
              {printImages.length > 0 ? 3 : 2}
            </span>
            <p>Golden Cake vous répond pour confirmer la commande, le délai et les modalités de paiement.</p>
          </li>
        </ol>
        <div className="flex flex-wrap gap-3 border-t border-sand pt-6">
          <Button
            type="button"
            onClick={() => {
              clear();
              setCleared(true);
            }}
          >
            J&apos;ai envoyé ma commande : vider le panier
          </Button>
          <Button type="button" variant="ghost" onClick={() => setSent(null)}>
            Modifier mes informations
          </Button>
        </div>
      </section>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem]">
      <form onSubmit={submit} noValidate className="flex flex-col gap-10">
        <section aria-labelledby="coord-title" className="flex flex-col gap-5">
          <h2 id="coord-title" className="font-display text-2xl">
            Vos coordonnées
          </h2>
          {saved && !forgotten && (
            <p role="status" className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl bg-cream px-4 py-3 text-sm">
              Vos coordonnées mémorisées sur cet appareil ont été pré-remplies.
              <button
                type="button"
                onClick={() => {
                  forgetCustomer();
                  setForgotten(true);
                  setRemember(false);
                  reset(defaults);
                }}
                className="font-medium underline decoration-gold underline-offset-4"
              >
                Les oublier
              </button>
            </p>
          )}
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nom et prénom" required error={errors.name?.message}>
              {(a11y) => <Input {...a11y} {...register("name")} autoComplete="name" maxLength={80} />}
            </Field>
            <Field label="Téléphone (WhatsApp)" required error={errors.phone?.message}>
              {(a11y) => <Input {...a11y} {...register("phone")} type="tel" autoComplete="tel" inputMode="tel" placeholder="+221 …" maxLength={20} />}
            </Field>
            <Field label="E-mail (facultatif)" error={errors.email?.message} className="sm:col-span-2">
              {(a11y) => <Input {...a11y} {...register("email")} type="email" autoComplete="email" maxLength={120} />}
            </Field>
          </div>
        </section>

        <section aria-labelledby="reception-title" className="flex flex-col gap-5">
          <h2 id="reception-title" className="font-display text-2xl">
            Réception
          </h2>
          <RadioCards name="delivery" legend="Mode de réception" options={deliveryModes} register={register} error={errors.delivery?.message} />
          {delivery === "livraison" && (
            <div className="grid gap-5 sm:grid-cols-[2fr_1fr]">
              <Field label="Adresse de livraison" required error={errors.address?.message}>
                {(a11y) => <Input {...a11y} {...register("address")} autoComplete="street-address" maxLength={200} />}
              </Field>
              <Field label="Quartier / ville" required error={errors.city?.message}>
                {(a11y) => <Input {...a11y} {...register("city")} autoComplete="address-level2" maxLength={80} />}
              </Field>
              <p className="text-xs text-text-muted sm:col-span-2">Les frais de livraison vous seront communiqués par Golden Cake.</p>
            </div>
          )}
          {delivery === "retrait" && (
            <p className="text-xs text-text-muted">L&apos;adresse et l&apos;horaire de retrait vous seront confirmés par Golden Cake.</p>
          )}
          <Field label="Date souhaitée" required hint="Format jj/mm/aa (ex. 20/12/26). Le délai est confirmé par Golden Cake selon les disponibilités." error={errors.date?.message} className="sm:max-w-xs">
            {(a11y) => (
              <div className="relative">
                <Input
                  {...a11y}
                  {...dateField}
                  onChange={(e) => {
                    e.target.value = maskFrDate(e.target.value);
                    void dateField.onChange(e);
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="jj/mm/aa"
                  maxLength={10}
                  className="pr-12"
                />
                {/* Calendrier natif en complément de la saisie */}
                <input
                  ref={pickerRef}
                  type="date"
                  min={today}
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 bottom-0 size-px opacity-0"
                  onChange={(e) => {
                    if (e.target.value) setValue("date", formatFrShortDate(e.target.value), { shouldValidate: true, shouldDirty: true });
                  }}
                />
                <button
                  type="button"
                  onClick={openPicker}
                  aria-label="Choisir la date dans un calendrier"
                  className="absolute top-1/2 right-1.5 flex size-9 -translate-y-1/2 items-center justify-center rounded-full hover:bg-rose/60"
                >
                  <CalendarDays className="size-4" aria-hidden="true" />
                </button>
              </div>
            )}
          </Field>
        </section>

        <section aria-labelledby="payment-title" className="flex flex-col gap-5">
          <h2 id="payment-title" className="font-display text-2xl">
            Paiement
          </h2>
          <RadioCards name="payment" legend="Moyen de paiement souhaité" options={paymentMethods} register={register} error={errors.payment?.message} />
          <p className="flex gap-3 rounded-2xl bg-rose/50 p-4 text-xs leading-relaxed">
            <Info className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Le paiement en ligne n&apos;est pas encore disponible : aucun montant n&apos;est prélevé sur ce site. Golden Cake
            vous indiquera comment régler (Wave, Orange Money ou espèces) après confirmation de votre commande.
          </p>
        </section>

        <section aria-labelledby="notes-title" className="flex flex-col gap-5">
          <h2 id="notes-title" className="sr-only">
            Remarques et validation
          </h2>
          <Field label="Remarques (facultatif)" error={errors.notes?.message}>
            {(a11y) => <Textarea {...a11y} {...register("notes")} maxLength={500} placeholder="Thème de la fête, précisions…" />}
          </Field>
          <div className="flex flex-col gap-1.5">
            <div className="flex items-start gap-3">
              <input id="consent" type="checkbox" {...register("consent")} aria-invalid={Boolean(errors.consent)} className="mt-0.5 size-5 shrink-0 accent-chocolate" />
              <label htmlFor="consent" className="text-sm leading-relaxed">
                J&apos;accepte d&apos;être recontacté(e) par Golden Cake sur WhatsApp ou par téléphone pour confirmer ma
                commande.
              </label>
            </div>
            {errors.consent && (
              <p role="alert" className="text-xs font-medium text-red-800">
                {errors.consent.message}
              </p>
            )}
          </div>
          <div className="flex items-start gap-3">
            <input
              id="remember"
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="mt-0.5 size-5 shrink-0 accent-chocolate"
            />
            <label htmlFor="remember" className="text-sm leading-relaxed">
              Mémoriser mes coordonnées sur cet appareil pour ma prochaine commande{" "}
              <span className="text-text-muted">(facultatif, effaçable à tout moment)</span>
            </label>
          </div>
          {whatsappReady ? (
            <Button type="submit" variant="dark" size="lg" className="sm:w-fit">
              <MessageCircle className="size-4" aria-hidden="true" /> Envoyer ma commande sur WhatsApp
            </Button>
          ) : (
            <p className="text-sm text-red-800">L&apos;envoi de commande est indisponible : le numéro WhatsApp n&apos;est pas configuré.</p>
          )}
        </section>
      </form>

      <aside aria-labelledby="order-summary-title" className="lg:sticky lg:top-24 lg:self-start">
        <div className="flex flex-col gap-5 rounded-card border border-sand bg-ivory p-6 shadow-soft">
          <div className="flex items-baseline justify-between gap-3">
            <h2 id="order-summary-title" className="font-display text-2xl">
              Votre commande
            </h2>
            <Link href="/panier" className="text-sm underline decoration-gold underline-offset-4">
              Modifier
            </Link>
          </div>
          <ul className="flex flex-col gap-3 text-sm">
            {totals.orderable.map((l) => (
              <li key={l.item.id} className="flex justify-between gap-4">
                <span>
                  {l.product?.name}
                  <span className="text-text-muted"> × {l.item.quantity}</span>
                  {l.missingImage && <span className="block text-xs text-text-muted">image à envoyer sur WhatsApp</span>}
                </span>
                <span className="shrink-0">{formatXOF(l.unitPrice * l.item.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="flex flex-col gap-2 border-t border-sand pt-4 text-sm">
            <div className="flex justify-between gap-4">
              <dt>Livraison</dt>
              <dd className="text-text-muted">{delivery === "livraison" ? "à confirmer" : "retrait"}</dd>
            </div>
            <div className={cn("flex items-end justify-between gap-4")}>
              <dt>Total estimé</dt>
              <dd className="font-display text-3xl">{formatXOF(totals.subtotal)}</dd>
            </div>
          </dl>
          {provisional && (
            <p className="text-xs text-text-muted italic">Prix provisoires, à confirmer par Golden Cake lors de la validation.</p>
          )}
        </div>
      </aside>
    </div>
  );
}
