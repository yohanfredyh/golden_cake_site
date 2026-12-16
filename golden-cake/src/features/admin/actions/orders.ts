"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { DENIED, getAdmin, type ActionResult } from "../auth";
import { fieldErrors, orderUpdateSchema } from "../schemas";

export async function updateOrder(id: string, _prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  if (!z.uuid().safeParse(id).success) return { ok: false, message: "Commande introuvable." };
  const parsed = orderUpdateSchema.safeParse({
    status: formData.get("status"),
    payment_status: formData.get("payment_status"),
    payment_reference: formData.get("payment_reference") ?? "",
    admin_note: formData.get("admin_note") ?? "",
  });
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs.", errors: fieldErrors(parsed.error) };

  const { data: current } = await admin.supabase.from("orders").select("paid_at").eq("id", id).maybeSingle();
  if (!current) return { ok: false, message: "Commande introuvable." };
  // Date d'encaissement : posée au premier passage à « Payée », effacée sinon.
  const paid_at = parsed.data.payment_status === "recu" ? (current.paid_at ?? new Date().toISOString()) : null;
  const { error } = await admin.supabase.from("orders").update({ ...parsed.data, paid_at }).eq("id", id);
  if (error) return { ok: false, message: `Mise à jour impossible : ${error.message}` };
  refresh();
  return { ok: true, message: "Commande mise à jour." };
}
