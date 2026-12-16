import "server-only";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";
import { supabasePublicKey, supabaseUrl } from "./env";

/**
 * Client « visiteur » sans cookies : lecture du contenu publié (catalogue,
 * galerie, témoignages, paramètres). Utilisable dans les fonctions `use cache`.
 */
export function createPublicClient() {
  if (!supabaseUrl || !supabasePublicKey) return null;
  return createClient<Database>(supabaseUrl, supabasePublicKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
