import type { Metadata } from "next";
import { Card, CardBody } from "@/components/ui/card";
import { requireAdmin } from "@/features/admin/auth";
import { AdminPageHeader, Notice } from "@/features/admin/components/page-header";
import { getPaymentProviders, onlinePaymentEnabled } from "@/lib/payments/config";

export const metadata: Metadata = { title: "Paiement" };

export default async function PaymentSettingsPage() {
  await requireAdmin();
  const providers = getPaymentProviders();
  return (
    <>
      <AdminPageHeader
        title="Paiement"
        description="État de la connexion entre le site et Wave / Orange Money."
      />
      <Notice tone="warning">
        {onlinePaymentEnabled
          ? "Le paiement en ligne est actif."
          : "Paiement en ligne non connecté : aucun montant n'est encaissé sur le site. Le client choisit son moyen de paiement (Wave, Orange Money ou espèces) et vous confirmez le règlement avec lui sur WhatsApp."}
      </Notice>

      <Card>
        <CardBody className="flex flex-col gap-3 text-sm leading-relaxed">
          <h2 className="font-display text-xl">En attendant : suivi manuel</h2>
          <p>
            Dans chaque commande, la rubrique <strong>Suivi</strong> permet d&apos;indiquer « À recevoir », « Acompte
            reçu », « Payée » ou « Remboursée », et de noter la référence de transaction Wave ou Orange Money. La
            date de paiement est enregistrée automatiquement.
          </p>
        </CardBody>
      </Card>

      <Card>
        <CardBody className="flex flex-col gap-4 text-sm">
          <h2 className="font-display text-xl">Activer le paiement en ligne</h2>
          <ol className="flex list-decimal flex-col gap-2 pl-5 leading-relaxed">
            <li>
              Ouvrir un compte marchand : un <strong>agrégateur</strong> (par exemple PayDunya, PayTech ou CinetPay,
              qui regroupent Wave et Orange Money) ou bien <strong>Wave Business</strong> et{" "}
              <strong>Orange Money marchand</strong> séparément.
            </li>
            <li>Récupérer les clés d&apos;accès (API) fournies par ce compte.</li>
            <li>
              Les transmettre à la personne qui gère l&apos;hébergement du site, pour les renseigner dans les variables
              d&apos;environnement listées ci-dessous (jamais dans un message public).
            </li>
            <li>
              Faire brancher l&apos;intégration : paiement, page de retour et confirmation automatique sécurisée. Elle
              n&apos;est pas encore développée ; les clés seules ne suffisent pas.
            </li>
          </ol>
          <ul className="flex flex-col gap-3 border-t border-sand pt-4">
            {providers.map((p) => (
              <li key={p.id} className="flex flex-col gap-1">
                <p className="font-medium">
                  {p.label} —{" "}
                  <span className={p.keysPresent ? "text-emerald-800" : "text-text-muted"}>
                    {p.keysPresent ? "clés renseignées, intégration à brancher" : "non configuré"}
                  </span>
                </p>
                <p className="text-xs text-text-muted">
                  {p.variables.map((v) => `${v.name} ${v.present ? "✓" : "—"}`).join(" · ")}
                </p>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </>
  );
}
