"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { MessageCircle, ShoppingBag } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { Button } from "@/components/ui/button";
import { QuantityInput } from "@/components/ui/quantity-input";
import { AddedNotice, type AddResult } from "@/features/cart/added-notice";
import { useCartStore } from "@/features/cart/cart-store";
import { buildProductOrderMessage } from "@/features/orders/whatsapp-messages";
import { formatXOF } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl, openWhatsApp } from "@/lib/whatsapp";
import type { OptionSelections, Product } from "@/types/catalog";
import { productPath } from "./constants";
import { OptionFields } from "./option-fields";
import { computeUnitPrice, getDefaultSelections, hasProvisionalPricing } from "./pricing";
import { buildSelectionSchema } from "./selection-schema";

export function ProductPurchasePanel({ product }: { product: Product }) {
  const schema = useMemo(() => buildSelectionSchema(product.options), [product.options]);
  const [quantity, setQuantity] = useState(1);
  const [popupBlocked, setPopupBlocked] = useState<string | null>(null);
  const [added, setAdded] = useState<AddResult | null>(null);
  const addItems = useCartStore((s) => s.add);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<OptionSelections>({
    resolver: zodResolver(schema),
    defaultValues: getDefaultSelections(product),
    mode: "onTouched",
  });

  const selections = useWatch({ control }) as OptionSelections;
  const unitPrice = computeUnitPrice(product, selections);
  const provisional = hasProvisionalPricing(product);
  const whatsappReady = Boolean(siteConfig.contact.whatsapp);

  const addToCart = handleSubmit((values) => {
    const ids = addItems([{ slug: product.slug, selections: values, quantity }]);
    setAdded((prev) => ({ requested: 1, added: ids.length, at: (prev?.at ?? 0) + 1 }));
  });

  const orderOnWhatsApp = handleSubmit((values) => {
    const message = buildProductOrderMessage({
      product,
      selections: values,
      quantity,
      unitPrice: computeUnitPrice(product, values),
      provisionalPrice: provisional,
      pageUrl: new URL(productPath(product), siteConfig.url).toString(),
    });
    const url = buildWhatsAppUrl(siteConfig.contact.whatsapp, message);
    if (!url) return;
    // Bloqueur de fenêtres : on propose un lien direct.
    setPopupBlocked(openWhatsApp(url) ? null : url);
  });

  return (
    <form onSubmit={orderOnWhatsApp} noValidate className="flex flex-col gap-7">
      <OptionFields options={product.options} register={register} errors={errors} />

      <div className="flex flex-col gap-5 rounded-card border border-sand bg-cream p-5">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">Quantité</span>
            <QuantityInput value={quantity} onChange={setQuantity} />
          </div>
          <div className="text-right" aria-live="polite">
            <p className="text-xs text-text-muted">Total estimé</p>
            <p className="font-display text-3xl">{formatXOF(unitPrice * quantity)}</p>
            {quantity > 1 && (
              <p className="text-xs text-text-muted">{formatXOF(unitPrice)} / unité</p>
            )}
          </div>
        </div>
        {provisional && (
          <p className="text-xs text-text-muted italic">
            Prix provisoires, à confirmer par Golden Cake lors de la validation de la commande.
          </p>
        )}

        <div className="flex flex-col gap-3">
          <Button type="button" size="lg" onClick={addToCart}>
            <ShoppingBag className="size-4" aria-hidden="true" />
            Ajouter au panier
          </Button>
          {whatsappReady ? (
            <Button type="submit" variant="dark" size="lg">
              <MessageCircle className="size-4" aria-hidden="true" />
              Commander directement sur WhatsApp
            </Button>
          ) : (
            <p className="text-sm text-text-muted">Commande WhatsApp indisponible (numéro non configuré).</p>
          )}
          <AddedNotice result={added} />
          {popupBlocked && (
            <p role="status" className="text-center text-sm">
              Votre navigateur a bloqué l&apos;ouverture.{" "}
              <a href={popupBlocked} target="_blank" rel="noopener noreferrer" className="underline">
                Ouvrir WhatsApp
              </a>
            </p>
          )}
        </div>
      </div>
    </form>
  );
}
