import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { AdminPageHeader } from "@/features/admin/components/page-header";
import { PasswordForm } from "@/features/admin/components/settings-forms";

export const metadata: Metadata = { title: "Mon compte" };

export default async function AccountPage() {
  const { user } = await requireAdmin();
  return (
    <>
      <AdminPageHeader title="Mon compte" description={`Connecté avec ${user.email}.`} />
      <Card>
        <CardBody className="flex flex-col gap-4">
          <h2 className="font-display text-xl">Changer le mot de passe</h2>
          <PasswordForm />
        </CardBody>
      </Card>
    </>
  );
}
