import "server-only";

/**
 * PAIEMENT EN LIGNE — MODE CONFIGURATION
 * ──────────────────────────────────────
 * Aucun paiement n'est effectué ni simulé par le site. Tant qu'aucun compte
 * marchand n'est relié, le client choisit seulement son moyen de paiement et
 * Golden Cake confirme le règlement avec lui (WhatsApp) ; l'équipe note ensuite
 * le paiement dans l'administration.
 *
 * Pour activer le paiement en ligne, il faudra :
 *   1. ouvrir un compte marchand (agrégateur comme PayDunya, PayTech ou CinetPay,
 *      ou bien Wave Business et Orange Money marchand en direct) ;
 *   2. renseigner les clés dans les variables d'environnement ci-dessous ;
 *   3. brancher l'intégration correspondante (création du paiement, page de
 *      retour, et webhook signé qui seul peut marquer une commande « payée »).
 * L'étape 3 n'est pas encore codée : la présence des clés ne suffit pas.
 */

export type PaymentProviderId = "agregateur" | "wave" | "orange-money";

export type PaymentProviderStatus = {
  id: PaymentProviderId;
  label: string;
  /** Variables attendues, et celles qui sont déjà renseignées. */
  variables: { name: string; present: boolean }[];
  keysPresent: boolean;
};

const PROVIDERS: { id: PaymentProviderId; label: string; variables: string[] }[] = [
  { id: "agregateur", label: "Agrégateur (Wave + Orange Money)", variables: ["PAYMENT_AGGREGATOR", "PAYMENT_AGGREGATOR_API_KEY", "PAYMENT_AGGREGATOR_SECRET"] },
  { id: "wave", label: "Wave Business (direct)", variables: ["WAVE_API_KEY", "WAVE_WEBHOOK_SECRET"] },
  {
    id: "orange-money",
    label: "Orange Money marchand (direct)",
    variables: ["ORANGE_MONEY_CLIENT_ID", "ORANGE_MONEY_CLIENT_SECRET", "ORANGE_MONEY_MERCHANT_KEY"],
  },
];

function present(name: string): boolean {
  return Boolean(process.env[name]?.trim());
}

export function getPaymentProviders(): PaymentProviderStatus[] {
  return PROVIDERS.map((p) => {
    const variables = p.variables.map((name) => ({ name, present: present(name) }));
    return { id: p.id, label: p.label, variables, keysPresent: variables.every((v) => v.present) };
  });
}

/**
 * Vrai seulement quand une intégration de paiement est réellement branchée.
 * Aucune ne l'est encore : le site ne propose donc jamais de payer en ligne.
 */
export const onlinePaymentEnabled = false;
