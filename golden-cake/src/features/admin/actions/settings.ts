"use server";

import { updateTag } from "next/cache";
import { DENIED, getAdmin, type ActionResult } from "../auth";
import { fieldErrors, readOptionPrices, readSettingsForm } from "../schemas";

export async function saveSettings(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  const parsed = readSettingsForm(formData);
  if (!parsed.success) return { ok: false, message: "Vérifiez les champs signalés.", errors: fieldErrors(parsed.error) };
  const { error } = await admin.supabase.from("site_settings").update(parsed.data).eq("id", 1);
  if (error) return { ok: false, message: `Enregistrement impossible : ${error.message}` };
  updateTag("settings");
  return { ok: true, message: "Coordonnées enregistrées. Le site public est à jour." };
}

export async function saveOptionPrices(_prev: ActionResult | null, formData: FormData): Promise<ActionResult> {
  const admin = await getAdmin();
  if (!admin) return DENIED;
  const { rows, errors } = readOptionPrices(formData);
  if (Object.keys(errors).length) return { ok: false, message: "Certains montants sont invalides.", errors };
  if (rows.length) {
    const { error } = await admin.supabase.from("option_prices").upsert(rows);
    if (error) return { ok: false, message: `Enregistrement impossible : ${error.message}` };
  }
  updateTag("products");
  return { ok: true, message: "Suppléments enregistrés. Les prix du site sont recalculés." };
}
