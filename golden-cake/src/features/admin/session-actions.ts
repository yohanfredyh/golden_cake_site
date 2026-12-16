"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSessionClient } from "@/lib/supabase/server";
import { DENIED, getAdmin, type ActionResult } from "./auth";

const loginSchema = z.object({
  email: z.email("Adresse e-mail invalide").max(200),
  password: z.string().min(1, "Mot de passe requis").max(200),
});

const GENERIC_ERROR = "Identifiants incorrects ou compte sans accès à l'administration.";

export async function signIn(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs.", errors: fieldErrors(parsed.error) };

  const supabase = await createSessionClient();
  if (!supabase) return { ok: false, message: "Le backend n'est pas encore connecté." };

  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return {
      ok: false,
      message: error.status === 429 ? "Trop de tentatives : réessayez dans quelques minutes." : GENERIC_ERROR,
    };
  }
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) {
    await supabase.auth.signOut();
    return { ok: false, message: GENERIC_ERROR };
  }
  redirect("/admin");
}

export async function signOut(): Promise<void> {
  const supabase = await createSessionClient();
  await supabase?.auth.signOut();
  redirect("/admin/connexion");
}

const passwordSchema = z
  .object({
    current: z.string().min(1, "Mot de passe actuel requis"),
    next: z
      .string()
      .min(12, "12 caractères minimum")
      .max(128)
      .regex(/[a-z]/, "Au moins une minuscule")
      .regex(/[A-Z]/, "Au moins une majuscule")
      .regex(/\d/, "Au moins un chiffre"),
    confirm: z.string(),
  })
  .refine((v) => v.next === v.confirm, { path: ["confirm"], message: "Les deux mots de passe ne correspondent pas" });

export async function changePassword(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs.", errors: fieldErrors(parsed.error) };

  // Vérifie le mot de passe actuel avant tout changement.
  const check = await admin.supabase.auth.signInWithPassword({ email: admin.user.email, password: parsed.data.current });
  if (check.error) return { ok: false, message: "Mot de passe actuel incorrect.", errors: { current: "Incorrect" } };

  const { error } = await admin.supabase.auth.updateUser({ password: parsed.data.next });
  if (error) return { ok: false, message: `Changement impossible : ${error.message}` };
  return { ok: true, message: "Mot de passe modifié." };
}

function fieldErrors(error: z.ZodError): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    errors[key] ??= issue.message;
  }
  return errors;
}
