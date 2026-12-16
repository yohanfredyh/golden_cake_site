/**
 * Construction de liens WhatsApp « click to chat ».
 * Format officiel : https://wa.me/<numéro international sans +>?text=<message encodé>
 *
 * Le numéro doit provenir de la configuration (`siteConfig.contact.whatsapp`) :
 * aucun numéro n'est jamais codé en dur.
 */

const WA_BASE_URL = "https://wa.me/";

/** Renvoie null si le numéro est absent ou invalide. */
export function buildWhatsAppUrl(phone: string | null | undefined, message?: string): string | null {
  if (!phone) return null;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 8 || digits.length > 15) return null;

  const url = `${WA_BASE_URL}${digits}`;
  const text = message?.trim();
  return text ? `${url}?text=${encodeURIComponent(text)}` : url;
}

export const DEFAULT_WHATSAPP_MESSAGE =
  "Bonjour Golden Cake, je souhaite avoir des informations sur vos créations.";

/**
 * Ouvre WhatsApp dans un nouvel onglet. Renvoie false si le navigateur a bloqué
 * l'ouverture (l'interface propose alors un lien direct).
 *
 * N.B. : avec l'option « noopener », `window.open` renvoie toujours null, ce qui
 * empêche de détecter un blocage. On coupe donc le lien avec la page d'origine
 * manuellement (`opener = null`) pour la même protection.
 */
export function openWhatsApp(url: string): boolean {
  const win = window.open(url, "_blank");
  if (!win) return false;
  win.opener = null;
  return true;
}

/**
 * Longueur maximale prudente d'un lien wa.me : au-delà, certains navigateurs ou
 * applications mobiles tronquent le message.
 */
export const WHATSAPP_MAX_URL_LENGTH = 6000;

/**
 * Forme d'un message de commande :
 * - `complet` : une ligne par option ;
 * - `compact` : les options d'une création sur une seule ligne ;
 * - `resume` : seulement le nom, la quantité et le prix de chaque création
 *   (le client précise les options dans la conversation).
 */
export type MessageFormat = "complet" | "compact" | "resume";

const MESSAGE_FORMATS: MessageFormat[] = ["complet", "compact", "resume"];

/**
 * Construit le lien avec la forme de message la plus détaillée qui tient dans
 * la longueur maximale ; à défaut, la forme résumée.
 */
export function buildFittingWhatsAppUrl(
  phone: string | null | undefined,
  buildMessage: (format: MessageFormat) => string,
  maxLength: number = WHATSAPP_MAX_URL_LENGTH,
): string | null {
  let url: string | null = null;
  for (const format of MESSAGE_FORMATS) {
    url = buildWhatsAppUrl(phone, buildMessage(format));
    if (!url || url.length <= maxLength) return url;
  }
  return url;
}
