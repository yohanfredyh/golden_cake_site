/**
 * Crée (ou réinitialise) un compte administrateur Golden Cake.
 *
 * Usage :
 *   node --env-file=.env.local scripts/create-admin.mjs adresse@exemple.com
 *
 * Un mot de passe provisoire aléatoire est généré et affiché UNE SEULE FOIS :
 * changez-le dès la première connexion (Admin → Mon compte).
 * Les inscriptions publiques sont désactivées : seul ce script crée des comptes.
 */
import { randomInt } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
  console.error("Usage : node --env-file=.env.local scripts/create-admin.mjs adresse@exemple.com");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !secret) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SECRET_KEY doivent être renseignés.");
  process.exit(1);
}

const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
const password =
  Array.from({ length: 16 }, () => alphabet[randomInt(alphabet.length)]).join("") + "Aa1";

const supabase = createClient(url, secret, { auth: { persistSession: false, autoRefreshToken: false } });

let userId;
for (let page = 1; !userId; page++) {
  const { data, error } = await supabase.auth.admin.listUsers({ page, perPage: 200 });
  if (error) throw error;
  userId = data.users.find((u) => u.email?.toLowerCase() === email)?.id;
  if (data.users.length < 200) break;
}

if (userId) {
  const { error } = await supabase.auth.admin.updateUserById(userId, { password, email_confirm: true });
  if (error) throw error;
  console.log("Compte existant : mot de passe réinitialisé.");
} else {
  const { data, error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true });
  if (error) throw error;
  userId = data.user.id;
  console.log("Compte créé.");
}

const { error: roleError } = await supabase.from("admin_users").upsert({ user_id: userId });
if (roleError) throw roleError;

console.log(`\nAdministrateur : ${email}\nMot de passe provisoire : ${password}\n`);
console.log("→ Connectez-vous sur /admin/connexion puis changez ce mot de passe dans « Mon compte ».");
