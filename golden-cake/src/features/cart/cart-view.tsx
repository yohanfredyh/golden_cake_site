"use client";

import {
  ArrowRight,
  Copy,
  ImageOff,
  Pencil,
  ShoppingBag,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { Button, ButtonLink } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import { productPath } from "@/features/catalog/constants";
import {
  describeSelections,
  hasProvisionalPricing,
} from "@/features/catalog/pricing";
import { OrderHistoryList } from "@/features/orders/order-history-list";
import { formatXOF } from "@/lib/format";
import type { Product } from "@/types/catalog";
import {
  CART_LIMITS,
  cartTotals,
  resolveCartLines,
  type CartLine,
} from "./cart-logic";
import { CartLinePreview } from "./cart-line-preview";
import { useCartStore } from "./cart-store";
import { useCartImages } from "./use-cart-images";

function CartSkeleton() {
  return (
    <div
      aria-hidden="true"
      className="grid animate-pulse gap-8 lg:grid-cols-[1fr_22rem]"
    >
      <div className="flex flex-col gap-4">
        {Array.from({ length: 2 }).map((_, i) => (
          <div key={i} className="h-40 rounded-card bg-sand/40" />
        ))}
      </div>
      <div className="h-64 rounded-card bg-sand/40" />
    </div>
  );
}

function EmptyCart() {
  return (
    <div className="flex flex-col items-center gap-6 rounded-card border border-sand bg-ivory px-6 py-16 text-center">
      <ShoppingBag className="size-10" strokeWidth={1.3} aria-hidden="true" />
      <div className="flex flex-col gap-2">
        <h2 className="font-display text-3xl">Votre panier est vide</h2>
        <p className="text-text-muted">
          Découvrez nos créations et composez la vôtre.
        </p>
      </div>
      <div className="flex flex-wrap justify-center gap-3">
        <ButtonLink href="/boutique-3d">Visiter la boutique 3D</ButtonLink>
        <ButtonLink href="/personnalisation" variant="secondary">
          Créer sur mesure
        </ButtonLink>
        <ButtonLink href="/cake-toppers" variant="ghost">
          Cake toppers
        </ButtonLink>
        <ButtonLink href="/impression-comestible" variant="ghost">
          Impression comestible
        </ButtonLink>
      </div>
    </div>
  );
}

function LineRow({ line, imageUrl }: { line: CartLine; imageUrl?: string }) {
  const { item, product } = line;
  const setQuantity = useCartStore((s) => s.update);
  const remove = useCartStore((s) => s.remove);
  const duplicate = useCartStore((s) => s.duplicate);
  const full = useCartStore((s) => s.items.length >= CART_LIMITS.maxItems);
  const name = product?.name ?? "Produit indisponible";

  return (
    <li className="grid grid-cols-[5.5rem_1fr] gap-4 rounded-card border border-sand bg-ivory p-4 sm:grid-cols-[8rem_1fr] sm:gap-6 sm:p-5">
      <CartLinePreview line={line} imageUrl={imageUrl} />

      <div className="flex min-w-0 flex-col gap-3">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1">
          <h3 className="font-display text-xl leading-tight">
            {product ? (
              <Link
                href={productPath(product)}
                className="hover:underline hover:decoration-gold hover:underline-offset-4"
              >
                {name}
              </Link>
            ) : (
              name
            )}
          </h3>
          {line.status === "ok" && (
            <p className="text-right">
              <span className="block font-display text-xl">
                {formatXOF(line.unitPrice * item.quantity)}
              </span>
              {item.quantity > 1 && (
                <span className="text-xs text-text-muted">
                  {formatXOF(line.unitPrice)} / unité
                </span>
              )}
            </p>
          )}
        </div>

        {product && (
          <p className="text-xs leading-relaxed break-words text-text-muted">
            {describeSelections(product, line.selections)
              .map(([label, value]) => `${label} : ${value}`)
              .join(" · ")}
          </p>
        )}

        {line.status === "indisponible" && (
          <p className="flex items-start gap-2 text-sm text-red-800">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {product
              ? "Ce produit est momentanément indisponible. Retirez-le pour poursuivre la commande."
              : "Ce produit n'est plus proposé. Retirez-le pour poursuivre la commande."}
          </p>
        )}
        {line.status === "a-verifier" && (
          <p className="flex items-start gap-2 text-sm text-red-800">
            <TriangleAlert
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            Certaines options sont à compléter ou ont changé : modifiez cet
            article.
          </p>
        )}
        {line.missingImage && (
          <p className="flex items-start gap-2 text-xs">
            <ImageOff className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
            Image non jointe : ajoutez-la via « Modifier » ou envoyez-la dans la
            conversation WhatsApp.
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-3">
          {line.status !== "indisponible" && (
            <QuantityInput
              value={item.quantity}
              max={CART_LIMITS.maxQuantity}
              onChange={(quantity) => setQuantity(item.id, { quantity })}
              label={`Quantité pour ${name}`}
            />
          )}
          <div className="flex flex-wrap gap-1">
            {product && (
              <Link
                href={`/personnalisation?modifier=${encodeURIComponent(item.id)}`}
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm hover:bg-rose/60"
              >
                <Pencil className="size-4" aria-hidden="true" /> Modifier
              </Link>
            )}
            {product && (
              <button
                type="button"
                onClick={() => duplicate(item.id)}
                disabled={full}
                title="Ajoute une copie à personnaliser autrement (ex. un autre prénom)"
                className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm hover:bg-rose/60 disabled:opacity-40"
              >
                <Copy className="size-4" aria-hidden="true" /> Dupliquer
              </button>
            )}
            <button
              type="button"
              onClick={() => remove(item.id)}
              className="inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-sm hover:bg-rose/60"
            >
              <Trash2 className="size-4" aria-hidden="true" /> Retirer
              <span className="sr-only"> {name}</span>
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export function CartView({ products }: { products: Product[] }) {
  const hydrated = useCartStore((s) => s.hydrated);
  const items = useCartStore((s) => s.items);
  const clear = useCartStore((s) => s.clear);
  const [confirmClear, setConfirmClear] = useState(false);
  const images = useCartImages(
    items.map((i) => i.imageId).filter((id): id is string => Boolean(id)),
  );

  if (!hydrated) return <CartSkeleton />;
  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-14">
        <EmptyCart />
        <OrderHistoryList />
      </div>
    );
  }

  const lines = resolveCartLines(items, products);
  const totals = cartTotals(lines);
  const provisional = totals.orderable.some(
    (l) => l.product && hasProvisionalPricing(l.product),
  );
  const canOrder = totals.blocked === 0 && totals.orderable.length > 0;

  return (
    <div className="flex flex-col gap-14">
      <div className="grid gap-8 lg:grid-cols-[1fr_22rem] lg:gap-10">
        <section
          aria-labelledby="cart-items-title"
          className="flex flex-col gap-4"
        >
          <h2 id="cart-items-title" className="sr-only">
            Articles du panier
          </h2>
          <ul className="flex flex-col gap-4">
            {lines.map((line) => (
              <LineRow
                key={line.item.id}
                line={line}
                imageUrl={
                  line.item.imageId ? images[line.item.imageId]?.url : undefined
                }
              />
            ))}
          </ul>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Link
              href="/personnalisation"
              className="text-sm underline decoration-gold underline-offset-4 hover:decoration-chocolate"
            >
              Ajouter une autre création
            </Link>
            {confirmClear ? (
              <span
                className="flex items-center gap-2 text-sm"
                role="group"
                aria-label="Confirmer la suppression"
              >
                Vider tout le panier ?
                <Button
                  type="button"
                  size="sm"
                  variant="dark"
                  onClick={() => clear()}
                >
                  Oui, vider
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  onClick={() => setConfirmClear(false)}
                >
                  Annuler
                </Button>
              </span>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="text-sm text-text-muted hover:text-chocolate"
              >
                Vider le panier
              </button>
            )}
          </div>
        </section>

        <aside
          aria-labelledby="cart-summary-title"
          className="lg:sticky lg:top-24 lg:self-start"
        >
          <div className="flex flex-col gap-5 rounded-card border border-sand bg-ivory p-6 shadow-soft">
            <h2 id="cart-summary-title" className="font-display text-2xl">
              Récapitulatif
            </h2>
            <dl className="flex flex-col gap-2 text-sm">
              <div className="flex justify-between gap-4">
                <dt>
                  Sous-total ({totals.count} article
                  {totals.count > 1 ? "s" : ""})
                </dt>
                <dd>{formatXOF(totals.subtotal)}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt>Livraison</dt>
                <dd className="text-right text-text-muted">à confirmer</dd>
              </div>
            </dl>
            <div
              className="flex items-end justify-between gap-4 border-t border-sand pt-4"
              aria-live="polite"
            >
              <span className="text-sm">Total estimé</span>
              <span className="font-display text-3xl">
                {formatXOF(totals.subtotal)}
              </span>
            </div>
            {provisional && (
              <p className="-mt-2 text-xs text-text-muted italic">
                Prix provisoires, à confirmer par Golden Cake lors de la
                validation de la commande.
              </p>
            )}
            {canOrder ? (
              <ButtonLink href="/commande" size="lg">
                Passer la commande{" "}
                <ArrowRight className="size-4" aria-hidden="true" />
              </ButtonLink>
            ) : (
              <>
                <Button
                  type="button"
                  size="lg"
                  disabled
                  aria-describedby="cart-blocked"
                >
                  Passer la commande
                </Button>
                <p id="cart-blocked" className="text-xs text-red-800">
                  {totals.blocked} article{totals.blocked > 1 ? "s" : ""} à
                  corriger ou retirer avant de commander.
                </p>
              </>
            )}
            <p className="text-xs leading-relaxed text-text-muted">
              Aucun paiement n&apos;est demandé en ligne : Golden Cake confirme
              votre commande, le délai et les modalités de paiement avec vous.
            </p>
          </div>
        </aside>
      </div>
      <OrderHistoryList />
    </div>
  );
}
