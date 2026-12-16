/**
 * Configuration centrale de GOLDEN CAKE.
 *
 * Toutes les informations de contact proviennent des variables d'environnement
 * (voir `.env.example`). Aucune valeur réelle n'est inventée : tant qu'une
 * variable n'est pas renseignée, la valeur vaut `null` et l'interface affiche
 * un état « à configurer » au lieu d'un faux numéro ou d'une fausse adresse.
 */

function readEnv(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

/** Ne garde que les chiffres (format international sans « + », requis par wa.me). */
function normalizePhone(value: string | null): string | null {
  if (!value) return null;
  const digits = value.replace(/\D/g, "");
  return digits.length >= 8 ? digits : null;
}

export const siteConfig = {
  name: "GOLDEN CAKE",
  shortName: "Golden Cake",
  description:
    "Cake toppers personnalisés et impression comestible sur gâteaux au Sénégal. Anniversaires, mariages, baptêmes et événements.",
  locale: "fr_SN",
  language: "fr",
  country: "Sénégal",
  currency: "XOF" as const,

  /**
   * Adresse publique du site. À défaut de NEXT_PUBLIC_SITE_URL, l'adresse de
   * production fournie par Vercel est utilisée, puis l'adresse locale.
   */
  url:
    readEnv(process.env.NEXT_PUBLIC_SITE_URL) ??
    (readEnv(process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL)
      ? `https://${readEnv(process.env.NEXT_PUBLIC_VERCEL_PROJECT_PRODUCTION_URL)}`
      : "http://localhost:3000"),

  contact: {
    /** Numéro WhatsApp au format international, ex. 221XXXXXXXXX. */
    whatsapp: normalizePhone(readEnv(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER)),
    phone: readEnv(process.env.NEXT_PUBLIC_CONTACT_PHONE),
    email: readEnv(process.env.NEXT_PUBLIC_CONTACT_EMAIL),
    address: readEnv(process.env.NEXT_PUBLIC_CONTACT_ADDRESS),
    city: readEnv(process.env.NEXT_PUBLIC_CONTACT_CITY),
    openingHours: readEnv(process.env.NEXT_PUBLIC_OPENING_HOURS),
  },

  social: {
    instagram: readEnv(process.env.NEXT_PUBLIC_INSTAGRAM_URL),
    facebook: readEnv(process.env.NEXT_PUBLIC_FACEBOOK_URL),
    tiktok: readEnv(process.env.NEXT_PUBLIC_TIKTOK_URL),
  },

  /** Chemin du logo officiel. Si le fichier est absent, un logo textuel provisoire est affiché. */
  logo: {
    path: "/logo/logo.svg",
    available: process.env.NEXT_PUBLIC_LOGO_AVAILABLE === "true",
  },
} as const;

export type SiteConfig = typeof siteConfig;
