import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Card, CardBody } from "@/components/ui/card";
import { getAdmin } from "@/features/admin/auth";
import { LoginForm } from "@/features/admin/components/login-form";

export const metadata: Metadata = { title: "Connexion" };

export default async function AdminLoginPage() {
  if (await getAdmin()) redirect("/admin");
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center gap-6 px-4 py-16">
      <div className="text-center">
        <p className="font-display text-3xl">Golden Cake</p>
        <p className="mt-1 text-sm text-text-muted">Espace d&apos;administration</p>
      </div>
      <Card>
        <CardBody className="flex flex-col gap-4">
          <h1 className="font-display text-2xl">Connexion</h1>
          <LoginForm />
          <p className="text-xs leading-relaxed text-text-muted">
            Accès réservé à l&apos;équipe Golden Cake. Les comptes sont créés par l&apos;administrateur
            technique ; il n&apos;y a pas d&apos;inscription publique.
          </p>
        </CardBody>
      </Card>
      <Link href="/" className="text-center text-sm underline underline-offset-4">
        Retour au site
      </Link>
    </div>
  );
}
