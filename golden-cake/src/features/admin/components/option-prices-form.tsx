"use client";

import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/form-controls";
import { saveOptionPrices } from "../actions/settings";
import { FormStatus, SubmitButton, useAdminForm } from "./form-kit";

export type PriceableOptionView = {
  id: string;
  label: string;
  choices: { value: string; label: string; price: number }[];
};

export function OptionPricesForm({ options }: { options: PriceableOptionView[] }) {
  const { state, onSubmit, pending, errors } = useAdminForm(saveOptionPrices);
  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6" noValidate>
      <div className="grid gap-6 lg:grid-cols-2">
        {options.map((option) => (
          <Card key={option.id}>
            <CardBody className="flex flex-col gap-3">
              <h2 className="font-display text-xl">{option.label}</h2>
              <ul className="flex flex-col gap-2">
                {option.choices.map((choice) => {
                  const name = `price:${option.id}:${choice.value}`;
                  const inputId = `p-${option.id}-${choice.value}`;
                  return (
                    <li key={choice.value} className="flex flex-wrap items-center gap-3">
                      <label htmlFor={inputId} className="flex-1 text-sm">{choice.label}</label>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-text-muted">+</span>
                        <Input
                          id={inputId}
                          name={name}
                          type="number"
                          inputMode="numeric"
                          min={0}
                          step={100}
                          defaultValue={choice.price}
                          aria-invalid={Boolean(errors[name])}
                          className="h-9 w-28 text-right"
                        />
                        <span className="w-10 text-xs text-text-muted">FCFA</span>
                      </div>
                      {errors[name] && <span role="alert" className="w-full text-right text-xs text-red-800">{errors[name]}</span>}
                    </li>
                  );
                })}
              </ul>
            </CardBody>
          </Card>
        ))}
      </div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <SubmitButton pending={pending}>Enregistrer les suppléments</SubmitButton>
        <FormStatus state={state} />
      </div>
    </form>
  );
}
