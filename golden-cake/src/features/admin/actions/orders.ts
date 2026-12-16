"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { DENIED, getAdmin, type ActionResult } from "../auth";
import { fieldErrors, orderUpdateSchema } from "../schemas";

export async function updateOrder(id: string, _prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Commande introuvable." };
  const parsed = orderUpdateSchema.safeParse({ status: formData.get("status"), admin_note: formData.get("admin_note") ?? "" });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs.", errors: fieldErrors(parsed.error) };
  const { error } = await admin.supabase.from("orders").update(parsed.data).eq("id", id);
  if (error) return { ok: false, message: `Mise à jour impossible : ${error.message}` };
  refresh();
  return { ok: true, message: "Commande mise à jour." };
}
