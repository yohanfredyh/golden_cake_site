import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { SettingsForm } from "@/features/admin/components/settings-forms";
import { siteConfig } from "@/lib/site-config";

export const metadata: Metadata = { title: "Coordonnées" };

export default async function SettingsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("site_settings").select("*").eq("id", 1).maybeSingle();
  if (error) throw new Error(`Chargement des coordonnées impossible : ${error.message}`);
  const env = siteConfig.contact;

  return (
    <>
      <AdminPageHeader
        title="Coordonnées"
        description="Affichées dans le pied de page et sur la page Contact. Le numéro WhatsApp se règle dans la configuration du site (variable NEXT_PUBLIC_WHATSAPP_NUMBER)."
      />
      <Card>
        <CardBody>
          <SettingsForm
            values={{
              contact_email: data?.contact_email ?? null,
              contact_phone: data?.contact_phone ?? null,
              address: data?.address ?? null,
              city: data?.city ?? null,
              opening_hours: data?.opening_hours ?? null,
              instagram_url: data?.instagram_url ?? null,
              facebook_url: data?.facebook_url ?? null,
              tiktok_url: data?.tiktok_url ?? null,
            }}
            fallbacks={{
              contact_email: env.email,
              contact_phone: env.phone,
              address: env.address,
              city: env.city,
              opening_hours: env.openingHours,
              instagram_url: siteConfig.social.instagram,
              facebook_url: siteConfig.social.facebook,
              tiktok_url: siteConfig.social.tiktok,
            }}
          />
        </CardBody>
      </Card>
    </>
  );
}
