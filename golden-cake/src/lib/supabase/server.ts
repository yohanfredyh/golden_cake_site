import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import type { Database } from "./database.types";
import { supabasePublicKey, supabaseUrl } from "./env";

/** Client lié à la session de l'utilisateur connecté (cookies). */
export async function createSessionClient() {
  if (!supabaseUrl || !supabasePublicKey) return null;
  const cookieStore = await cookies();
  return createServerClient<Database>(supabaseUrl, supabasePublicKey, {
    cookies: {
      getAll: () => cookieStore.getAll(),
      setAll: (toSet) => {
        try {
          for (const { name, value, options } of toSet) cookieStore.set(name, value, options);
        } catch {
          // Appelé depuis un composant serveur : le proxy rafraîchit la session.
        }
      },
    },
  });
}
