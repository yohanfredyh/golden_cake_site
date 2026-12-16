"use client";

import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  label?: string;
  className?: string;
};

export function QuantityInput({ value, onChange, min = 1, max = 99, label = "Quantité", className }: Props) {
  const clamp = (n: number) => Math.min(max, Math.max(min, Number.isFinite(n) ? Math.round(n) : min));

  return (
    <div
      role="group"
      aria-label={label}
      className={cn("inline-flex h-11 items-center rounded-full border border-sand bg-ivory", className)}
    >
      <button
        type="button"
        onClick={() => onChange(clamp(value - 1))}
        disabled={value <= min}
        aria-label="Diminuer la quantité"
        className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-rose/60 disabled:opacity-40"
      >
        <Minus className="size-4" />
      </button>
      <input
        type="number"
        inputMode="numeric"
        min={min}
        max={max}
        value={value}
        aria-label={label}
        onChange={(e) => onChange(clamp(e.target.valueAsNumber))}
        className="w-10 [appearance:textfield] bg-transparent text-center text-sm font-medium focus:outline-none [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <button
        type="button"
        onClick={() => onChange(clamp(value + 1))}
        disabled={value >= max}
        aria-label="Augmenter la quantité"
        className="flex size-11 items-center justify-center rounded-full transition-colors hover:bg-rose/60 disabled:opacity-40"
      >
        <Plus className="size-4" />
      </button>
    </div>
  );
}
