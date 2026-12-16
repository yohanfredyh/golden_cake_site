/**
 * Génère supabase/seed.sql à partir du catalogue provisoire du site.
 * Usage : npx tsx scripts/generate-seed.ts
 */
import { writeFileSync } from "node:fs";
import { productSeeds } from "../src/features/catalog/provisional-products";

const q = (v: string) => `'${v.replace(/'/g, "''")}'`;
const arr = (values: readonly string[]) => `array[${values.map(q).join(", ")}]::text[]`;

const rows = productSeeds.map((p, index) =>
  `  (${[
    q(p.id), q(p.slug), q(p.category), q(p.name), q(p.shortDescription), q(p.description),
    arr(p.details), arr(p.occasions), arr(p.fields), String(p.basePrice), String(p.priceIsProvisional),
    q(p.image), String(p.featured), String(index * 10),
  ].join(", ")})`,
);

const sql = `-- ─────────────────────────────────────────────────────────────
-- GOLDEN CAKE — données de départ (générées par scripts/generate-seed.ts)
-- Catalogue PROVISOIRE : prix marqués « provisoires », modifiables dans /admin.
-- Aucun témoignage ni photo de galerie n'est inventé : ils sont ajoutés
-- depuis l'administration.
-- ─────────────────────────────────────────────────────────────

insert into public.products (
  id, slug, category, name, short_description, description, details, occasions, fields,
  base_price, price_is_provisional, illustration, featured, sort_order
) values
${rows.join(",\n")}
on conflict (id) do nothing;
`;

writeFileSync(new URL("../supabase/seed.sql", import.meta.url), sql, "utf8");
console.log(`seed.sql : ${rows.length} produits`);
