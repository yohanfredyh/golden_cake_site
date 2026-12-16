"use client";

import { Field, Input, Select, Textarea } from "@/components/ui/form-controls";
import { updateOrder } from "../actions/orders";
import { ORDER_STATUSES, PAYMENT_STATUSES } from "../schemas";
import { FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export function OrderForm({ id, status, paymentStatus, paymentReference, adminNote }: {
  id: string;
  status: string;
  paymentStatus: string;
  paymentReference: string | null;
  adminNote: string | null;
}) {
  const { state, onSubmit, pending, errors } = useAdminForm(updateOrder.bind(null, id));
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Statut de la commande" error={errors.status}>
        {(a) => (
          <Select {...a} name="status" defaultValue={status}>
            {Object.entries(ORDER_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Paiement" hint="À mettre à jour quand vous recevez le règlement." error={errors.payment_status}>
        {(a) => (
          <Select {...a} name="payment_status" defaultValue={paymentStatus}>
            {Object.entries(PAYMENT_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Référence de transaction" hint="Facultatif : identifiant Wave ou Orange Money du paiement." error={errors.payment_reference}>
        {(a) => <Input {...a} name="payment_reference" defaultValue={paymentReference ?? ""} maxLength={120} />}
      </Field>
      <Field label="Note interne" hint="Visible uniquement dans l'administration." error={errors.admin_note}>
        {(a) => <Textarea {...a} name="admin_note" defaultValue={adminNote ?? ""} maxLength={2000} />}
      </Field>
      <FormStatus state={state} />
      <SubmitButton pending={pending}>Enregistrer</SubmitButton>
    </form>
  );
}
