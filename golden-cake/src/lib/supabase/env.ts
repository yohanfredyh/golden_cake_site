/**
 * Configuration Supabase lue depuis les variables d'environnement.
 * Tant qu'elles ne sont pas renseignées, le site fonctionne avec le catalogue
 * provisoire et l'espace d'administration affiche « backend à connecter ».
 */
function readEnv(value: string | undefined): string | null {
  const trimmed = value?.trim();
  return trimmed ? trimmed : null;
}

export const supabaseUrl = readEnv(process.env.NEXT_PUBLIC_SUPABASE_URL);

/** Clé publique (publishable / anon) : utilisable dans le navigateur, soumise aux règles RLS. */
export const supabasePublicKey =
  readEnv(process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) ?? readEnv(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const isSupabaseConfigured = Boolean(supabaseUrl && supabasePublicKey);

/** Noms des espaces de stockage (voir la migration SQL). */
export const buckets = {
  orderImages: "order-images",
  productImages: "product-images",
  gallery: "gallery",
} as const;

/** URL publique d'un fichier d'un espace de stockage public. */
export function publicStorageUrl(bucket: string, path: string | null | undefined): string | null {
  if (!path || !supabaseUrl) return null;
  const encoded = path.split("/").map(encodeURIComponent).join("/");
  return `${supabaseUrl}/storage/v1/object/public/${bucket}/${encoded}`;
}
