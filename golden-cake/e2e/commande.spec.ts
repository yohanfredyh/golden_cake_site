import { createClient } from "@supabase/supabase-js";
import { expect, test } from "@playwright/test";

/**
 * Commande complète enregistrée dans la base, puis supprimée.
 * Lancé seulement si la clé secrète Supabase est disponible (fichier .env.local).
 */
const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const secret = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
const CUSTOMER = "TEST E2E parcours";

test.skip(!url || !secret, "Backend non configuré : test de commande complète ignoré.");
// Une seule exécution suffit (la limitation autorise 5 commandes / 10 min par connexion).
test.skip(({ isMobile }) => isMobile, "Exécuté une seule fois, sur ordinateur.");

function inDays(days: number): string {
  const d = new Date(Date.now() + days * 86_400_000);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${String(d.getUTCFullYear()).slice(2)}`;
}

test.afterAll(async () => {
  if (!url || !secret) return;
  const supabase = createClient(url, secret, { auth: { persistSession: false } });
  await supabase.from("orders").delete().eq("customer_name", CUSTOMER);
});

test("une commande validée est enregistrée avec les prix recalculés", async ({ page }) => {
  await page.goto("/cake-toppers/topper-prenom-et-age");
  await page.getByLabel(/^Prénom\(s\)/).first().fill("Awa");
  await page.getByLabel(/^Âge/).first().fill("30");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByText("Ajouté au panier.")).toBeVisible();

  await page.goto("/commande");
  await page.getByLabel(/^Nom et prénom/).fill(CUSTOMER);
  await page.getByLabel(/^Téléphone/).fill("77 000 00 00");
  await page.getByLabel(/^Date souhaitée/).fill(inDays(5));
  await page.locator("#consent").check();
  await page.getByRole("button", { name: /Valider ma commande/ }).click();

  await expect(page.getByText("Votre commande est enregistrée")).toBeVisible();
  await expect(page.getByRole("link", { name: /Envoyer sur WhatsApp/ })).toBeVisible();

  const supabase = createClient(url!, secret!, { auth: { persistSession: false } });
  const { data } = await supabase
    .from("orders")
    .select("reference, total, status, payment_status, order_items(product_name, quantity, unit_price, options_text)")
    .eq("customer_name", CUSTOMER)
    .single();
  expect(data?.status).toBe("nouvelle");
  expect(data?.payment_status).toBe("a-recevoir");
  expect(data?.order_items).toHaveLength(1);
  const item = data!.order_items[0];
  expect(item.product_name).toBe("Topper prénom & âge");
  expect(data!.total).toBe(item.unit_price * item.quantity);
  expect(JSON.stringify(item.options_text)).toContain("Awa");
  await expect(page.getByText(data!.reference).first()).toBeVisible();
});
