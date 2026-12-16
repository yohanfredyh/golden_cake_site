"use client";

import type { FieldErrors, UseFormRegister } from "react-hook-form";
import { Field, Input } from "@/components/ui/form-controls";
import { formatXOF } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ChoiceOption, OptionSelections, ProductOption } from "@/types/catalog";

export function ChoiceField({
  option,
  register,
  error,
}: {
  option: ChoiceOption;
  register: UseFormRegister<OptionSelections>;
  error?: string;
}) {
  const swatches = option.display === "swatches";
  return (
    <fieldset className="flex flex-col gap-2.5">
      <legend className="mb-2.5 text-sm font-medium">
        {option.label}
        {option.provisional && (
          <span className="ml-2 text-xs font-normal text-text-muted italic">(à confirmer)</span>
        )}
      </legend>
      <div className="flex flex-wrap gap-2">
        {option.choices.map((choice) => (
          <label key={choice.value} className="cursor-pointer">
            <input type="radio" value={choice.value} className="peer sr-only" {...register(option.id)} />
            <span
              className={cn(
                "flex items-center gap-2 rounded-full border border-sand bg-ivory text-sm transition-colors",
                "peer-checked:border-chocolate peer-checked:bg-rose peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-chocolate",
                "hover:border-chocolate/40",
                swatches ? "py-1.5 pr-3.5 pl-1.5" : "px-4 py-2",
              )}
            >
              {swatches && choice.swatch && (
                <span
                  aria-hidden="true"
                  className="size-6 rounded-full border border-chocolate/15"
                  style={{ background: choice.swatch }}
                />
              )}
              {choice.label}
              {choice.priceDelta > 0 && (
                <span className="text-xs text-text-muted">+{formatXOF(choice.priceDelta)}</span>
              )}
            </span>
          </label>
        ))}
      </div>
      {option.hint && <p className="text-xs text-text-muted">{option.hint}</p>}
      {error && (
        <p role="alert" className="text-xs font-medium text-red-800">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Champs de personnalisation d'un produit (texte, nombre, choix). */
export function OptionFields({
  options,
  register,
  errors,
}: {
  options: ProductOption[];
  register: UseFormRegister<OptionSelections>;
  errors: FieldErrors<OptionSelections>;
}) {
  return options.map((option) => {
    const error = errors[option.id]?.message;
    if (option.kind === "choice") {
      return <ChoiceField key={option.id} option={option} register={register} error={error} />;
    }
    return (
      <Field key={option.id} label={option.label} hint={option.hint} required={option.required} error={error}>
        {(a11y) => (
          <Input
            {...a11y}
            {...register(option.id)}
            type={option.kind === "number" ? "number" : "text"}
            inputMode={option.kind === "number" ? "numeric" : undefined}
            min={option.kind === "number" ? option.min : undefined}
            max={option.kind === "number" ? option.max : undefined}
            maxLength={option.kind === "text" ? option.maxLength : undefined}
            placeholder={option.placeholder}
            autoComplete="off"
          />
        )}
      </Field>
    );
  });
}
