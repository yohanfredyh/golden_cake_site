import "server-only";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { createSessionClient } from "@/lib/supabase/server";

export type AdminUser = { id: string; email: string };

/**
 * Utilisateur connecté ET présent dans la table admin_users, sinon null.
 * `getUser()` revalide le jeton auprès de Supabase (pas seulement le cookie).
 */
export async function getAdmin() {
  // Données propres à chaque requête : jamais de pré-rendu (la session lit l'heure courante).
  await connection();
  const supabase = await createSessionClient();
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return null;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return null;
  return { user: { id: data.user.id, email: data.user.email ?? "" } satisfies AdminUser, supabase };
}

/** Pour les pages admin : redirige vers la connexion si l'accès est refusé. */
export async function requireAdmin() {
  const admin = await getAdmin();
  if (!admin) redirect("/admin/connexion");
  return admin;
}

/** Résultat standard des actions de l'administration. */
export type ActionResult = {
  ok: boolean;
  message: string;
  errors?: Record<string, string>;
};

export const DENIED: ActionResult = { ok: false, message: "Accès refusé : reconnectez-vous." };
