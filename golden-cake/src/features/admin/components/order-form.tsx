"use client";

import { Field, Select, Textarea } from "@/components/ui/form-controls";
import { updateOrder } from "../actions/orders";
import { ORDER_STATUSES } from "../schemas";
import { FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export function OrderForm({ id, status, adminNote }: { id: string; status: string; adminNote: string | null }) {
  const { state, onSubmit, pending, errors } = useAdminForm(updateOrder.bind(null, id));
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field label="Statut" error={errors.status}>
        {(a) => (
          <Select {...a} name="status" defaultValue={status}>
            {Object.entries(ORDER_STATUSES).map(([value, label]) => (
              <option key={value} value={value}>{label}</option>
            ))}
          </Select>
        )}
      </Field>
      <Field label="Note interne" hint="Visible uniquement dans l'administration." error={errors.admin_note}>
        {(a) => <Textarea {...a} name="admin_note" defaultValue={adminNote ?? ""} maxLength={2000} />}
      </Field>
      <FormStatus state={state} />
      <SubmitButton pending={pending}>Enregistrer</SubmitButton>
    </form>
  );
}
