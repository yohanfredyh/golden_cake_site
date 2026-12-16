import { defineConfig, devices } from "@playwright/test";

/**
 * Tests de parcours dans un vrai navigateur (Chrome installé sur la machine,
 * aucun navigateur n'est téléchargé).
 *
 *   npm run test:e2e                 → site sur http://localhost:3000 (démarré si besoin)
 *   E2E_BASE_URL=http://… npm run test:e2e   → autre adresse (ex. préproduction)
 *
 * Le test de commande complète n'est lancé que si SUPABASE_SECRET_KEY est
 * disponible (il supprime ensuite la commande de test).
 */
// Variables locales (Supabase) pour le test de commande complète, si le fichier existe.
try {
  process.loadEnvFile(".env.local");
} catch {
  // Pas de fichier : le test de commande complète sera ignoré.
}

const baseURL = process.env.E2E_BASE_URL ?? "http://localhost:3000";

export default defineConfig({
  testDir: "./e2e",
  timeout: 60_000,
  expect: { timeout: 15_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"]],
  use: {
    baseURL,
    channel: "chrome",
    locale: "fr-FR",
    timezoneId: "Africa/Dakar",
    trace: "retain-on-failure",
  },
  projects: [
    { name: "ordinateur", use: { ...devices["Desktop Chrome"], channel: "chrome" } },
    { name: "mobile", use: { ...devices["Pixel 7"], channel: "chrome" } },
  ],
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : { command: "npm run dev", url: baseURL, reuseExistingServer: true, timeout: 120_000 },
});
