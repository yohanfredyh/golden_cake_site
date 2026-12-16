"use client";

import { History, MessageCircle, X } from "lucide-react";
import { formatFrShortDate, localISODate } from "@/features/checkout/checkout";
import { formatXOF } from "@/lib/format";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";
import { useOrderHistory } from "./order-history";
import { buildOrderFollowUpMessage } from "./whatsapp-messages";

/** Commandes envoyées depuis cet appareil, avec relance WhatsApp. */
export function OrderHistoryList() {
  const hydrated = useOrderHistory((s) => s.hydrated);
  const orders = useOrderHistory((s) => s.orders);
  const remove = useOrderHistory((s) => s.remove);
  const clear = useOrderHistory((s) => s.clear);

  if (!hydrated || orders.length === 0) return null;

  return (
    <section aria-labelledby="history-title" className="flex flex-col gap-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2 id="history-title" className="flex items-center gap-2 font-display text-2xl">
          <History className="size-5" strokeWidth={1.5} aria-hidden="true" /> Mes commandes envoyées
        </h2>
        <button type="button" onClick={clear} className="text-sm text-text-muted hover:text-chocolate">
          Effacer l&apos;historique
        </button>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {orders.map((order) => {
          const date = formatFrShortDate(localISODate(new Date(order.sentAt)));
          const itemCount = order.items.reduce((n, i) => n + i.quantity, 0);
          const url = buildWhatsAppUrl(
            siteConfig.contact.whatsapp,
            buildOrderFollowUpMessage({ reference: order.reference, date, total: order.total, itemCount }),
          );
          return (
            <li key={order.reference} className="flex flex-col gap-3 rounded-card border border-sand bg-ivory p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs tracking-widest uppercase">N° {order.reference}</p>
                  <p className="text-sm text-text-muted">Envoyée le {date}</p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(order.reference)}
                  aria-label={`Retirer la commande ${order.reference} de l'historique`}
                  className="flex size-8 items-center justify-center rounded-full hover:bg-rose/60"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              </div>
              <p className="text-sm">{order.items.map((i) => `${i.name} × ${i.quantity}`).join(" · ")}</p>
              <p className="font-display text-xl">
                {formatXOF(order.total)}
                {order.provisional && <span className="ml-2 font-sans text-xs text-text-muted italic">estimé</span>}
              </p>
              {url && (
                <a
                  href={url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex w-fit items-center gap-2 text-sm font-medium underline decoration-gold underline-offset-4 hover:decoration-chocolate"
                >
                  <MessageCircle className="size-4" aria-hidden="true" /> Écrire au sujet de cette commande
                </a>
              )}
            </li>
          );
        })}
      </ul>
      <p className="text-xs text-text-muted">
        Historique conservé uniquement sur cet appareil. Seul le message envoyé dans WhatsApp fait foi.
      </p>
    </section>
  );
}
