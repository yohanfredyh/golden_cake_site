import type { Metadata } from "next";
import { requireAdmin } from "@/features/admin/auth";
import { OptionPricesForm } from "@/features/admin/components/option-prices-form";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { priceableOptions } from "@/features/catalog/fields";
import { toOverrides } from "@/services/product-mapper";

export const metadata: Metadata = { title: "Suppléments" };

export default async function OptionPricesPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("option_prices").select("option_id, choice_value, price_delta");
  if (error) throw new Error(`Chargement des suppléments impossible : ${error.message}`);
  const overrides = toOverrides(data);

  const options = priceableOptions.map((option) => ({
    id: option.id,
    label: option.label,
    choices: option.choices.map((c) => ({
      value: c.value,
      label: c.label,
      price: overrides[option.id]?.[c.value] ?? c.priceDelta,
    })),
  }));

  return (
    <>
      <AdminPageHeader
        title="Suppléments"
        description="Montant ajouté au prix de base quand le client choisit cette option (0 = sans supplément). S'applique à tous les produits concernés."
      />
      <OptionPricesForm options={options} />
    </>
  );
}
