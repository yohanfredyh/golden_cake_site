import { expect, test, type Page } from "@playwright/test";

/** Ajoute le topper « prénom & âge » au panier depuis sa fiche produit. */
async function addTopperToCart(page: Page) {
  await page.goto("/cake-toppers/topper-prenom-et-age");
  await page.getByLabel(/^Prénom\(s\)/).first().fill("Awa");
  await page.getByLabel(/^Âge/).first().fill("30");
  await page.getByRole("button", { name: "Ajouter au panier" }).click();
  await expect(page.getByText("Ajouté au panier.")).toBeVisible();
}

test.describe("Parcours client", () => {
  test("l'accueil présente la boutique et ses entrées principales", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/GOLDEN CAKE/);
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    await expect(page.locator("a[href='/boutique-3d']").first()).toBeAttached();
    await expect(page.locator("a[href='/cake-toppers']").first()).toBeAttached();
  });

  test("ajouter une création au panier puis la retrouver dans « Mon panier »", async ({ page }) => {
    await addTopperToCart(page);
    await page.goto("/panier");
    await expect(page.getByRole("heading", { name: "Topper prénom & âge" })).toBeVisible();
    await expect(page.getByText("Prénom(s) : Awa")).toBeVisible();
    await expect(page.getByRole("link", { name: /Passer la commande/ })).toBeVisible();
  });

  test("une personnalisation incomplète est signalée et n'ajoute rien", async ({ page }) => {
    await page.goto("/personnalisation?produits=topper-prenom-et-age");
    await page.getByRole("button", { name: /Ajouter .*au panier/ }).first().click();
    await expect(page.getByRole("alert").filter({ hasText: "Rien n'a encore été ajouté au panier" })).toBeVisible();
    const stored = await page.evaluate(() => localStorage.getItem("golden-cake-panier"));
    expect(stored === null || JSON.parse(stored).state.items.length === 0).toBe(true);
  });

  test("le formulaire de commande signale les champs manquants", async ({ page }) => {
    await addTopperToCart(page);
    await page.goto("/commande");
    await page.getByRole("button", { name: /Valider ma commande/ }).click();
    await expect(page.getByLabel(/^Nom et prénom/)).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByLabel(/^Téléphone/)).toHaveAttribute("aria-invalid", "true");
  });

  test("la boutique 3D mène toujours à la version 2D", async ({ page }) => {
    await page.goto("/boutique-3d");
    const heading2d = page.getByRole("heading", { name: "La boutique en version 2D" });
    // Bouton de l'écran d'accueil (celui de la barre d'outils est masqué tant qu'on n'est pas entré).
    const button2d = page.getByRole("button", { name: /Préférer la version 2D/i });
    // Sans 3D (navigateur incompatible), la version 2D s'affiche directement ;
    // sinon, le bouton « version 2D » y mène.
    await expect(heading2d.or(button2d).first()).toBeVisible();
    if (!(await heading2d.isVisible())) await button2d.click();
    await expect(heading2d).toBeVisible();
    await expect(page.getByRole("link", { name: /Topper prénom & âge/ }).first()).toBeVisible();
  });
});

test.describe("Sécurité", () => {
  test("les en-têtes de protection sont envoyés", async ({ request }) => {
    const res = await request.get("/");
    const h = res.headers();
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("l'administration exige une connexion", async ({ page }) => {
    await page.goto("/admin/commandes");
    await expect(page).toHaveURL(/\/admin\/connexion$/);
    await expect(page.getByRole("heading", { name: "Connexion" })).toBeVisible();
  });

  test("de mauvais identifiants donnent un message générique", async ({ page }) => {
    await page.goto("/admin/connexion");
    await page.getByLabel(/^Adresse e-mail/).fill("inconnu@example.com");
    await page.getByLabel(/^Mot de passe/).fill("mauvais-mot-de-passe");
    await page.getByRole("button", { name: "Se connecter" }).click();
    await expect(page.getByText("Identifiants incorrects ou compte sans accès à l'administration.")).toBeVisible();
    await expect(page).toHaveURL(/\/admin\/connexion$/);
  });
});
