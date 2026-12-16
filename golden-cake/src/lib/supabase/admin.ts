import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabaseUrl } from "./env";

/**
 * Client serveur avec la clé secrète : contourne les règles RLS.
 * Réservé aux opérations validées côté serveur (création de commande).
 * Ne JAMAIS l'importer dans un composant client.
 */
export function createServiceClient() {
  const secret = process.env.SUPABASE_SECRET_KEY?.trim() || process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !secret) return null;
  return createClient<Database>(supabaseUrl, secret, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
