"use client";

import { MessageCircle } from "lucide-react";
import { usePathname } from "next/navigation";
import { contextualWhatsAppMessage } from "@/lib/contextual-whatsapp";
import { siteConfig } from "@/lib/site-config";
import { buildWhatsAppUrl } from "@/lib/whatsapp";

/**
 * Bouton WhatsApp flottant, présent sur toutes les pages. Le message pré-rempli
 * s'adapte à la page visitée (produit, panier, boutique 3D…).
 * - Numéro configuré : lien wa.me fonctionnel.
 * - Numéro absent : rien en production (pas de bouton mort) ; un rappel visible en développement.
 */
export function WhatsAppButton() {
  const pathname = usePathname();
  const url = buildWhatsAppUrl(siteConfig.contact.whatsapp, contextualWhatsAppMessage(pathname, siteConfig.url));
  if (pathname.startsWith("/admin")) return null;
  // Boutique 3D sur mobile : l'écran est occupé par les commandes de visite,
  // et les fiches produits y proposent déjà la commande WhatsApp.
  const hiddenOnMobile = pathname.startsWith("/boutique-3d");

  if (!url) {
    if (process.env.NODE_ENV === "production") return null;
    return (
      <p
        role="note"
        className="fixed right-4 bottom-4 z-50 max-w-56 rounded-2xl border border-dashed border-chocolate/40 bg-ivory/95 px-4 py-3 text-xs text-chocolate shadow-soft"
      >
        <strong className="font-medium">WhatsApp non configuré.</strong> Renseignez
        NEXT_PUBLIC_WHATSAPP_NUMBER dans .env.local.
      </p>
    );
  }

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Nous écrire sur WhatsApp (nouvel onglet)"
      className={`whatsapp-fab group fixed right-4 bottom-4 z-50 ${hiddenOnMobile ? "max-sm:hidden" : ""} flex items-center gap-2 rounded-full bg-chocolate py-3 pr-5 pl-4 text-sm font-medium text-ivory shadow-lift transition-transform duration-300 hover:-translate-y-0.5 sm:right-6 sm:bottom-6`}
    >
      <span className="relative flex size-6 items-center justify-center">
        <span className="absolute inset-0 animate-ping rounded-full bg-pink/40 motion-reduce:hidden" />
        <MessageCircle className="relative size-5" strokeWidth={1.8} />
      </span>
      <span>WhatsApp</span>
    </a>
  );
}
