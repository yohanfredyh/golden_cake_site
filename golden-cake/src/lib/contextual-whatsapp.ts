import { DEFAULT_WHATSAPP_MESSAGE } from "./whatsapp";

/**
 * Message pré-rempli du bouton WhatsApp flottant, adapté à la page visitée.
 * Le lien de la page est joint quand il aide Golden Cake à comprendre la demande.
 */
export function contextualWhatsAppMessage(pathname: string, siteUrl: string): string {
  const path = pathname.replace(/\/+$/, "") || "/";
  const pageUrl = new URL(path, siteUrl).toString();
  const hello = "Bonjour Golden Cake,";

  if (/^\/cake-toppers\/[^/]+$/.test(path)) return `${hello} j'ai une question sur ce cake topper :\n${pageUrl}`;
  if (/^\/impression-comestible\/[^/]+$/.test(path)) return `${hello} j'ai une question sur cette impression comestible :\n${pageUrl}`;
  if (path === "/cake-toppers") return `${hello} j'aimerais des informations sur vos cake toppers.`;
  if (path === "/impression-comestible") return `${hello} j'aimerais des informations sur l'impression comestible.`;
  if (path === "/boutique-3d") return `${hello} je visite votre boutique 3D et j'aimerais un conseil.`;
  if (path === "/personnalisation") return `${hello} j'aimerais de l'aide pour personnaliser ma création.`;
  if (path === "/panier" || path === "/commande") return `${hello} j'ai une question sur ma commande en cours.`;
  return DEFAULT_WHATSAPP_MESSAGE;
}
