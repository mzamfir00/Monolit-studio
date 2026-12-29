"use client";

import { useState, type InputHTMLAttributes } from "react";

/**
 * Whole-number field that can be emptied and retyped. The parent only ever sees a valid quantity (1 … max); what is
 * being typed stays local until the field is left.
 */
export function QuantityInput({
  value,
  max,
  onChange,
  ...props
}: { value: number; max: number; onChange: (value: number) => void } & Omit<
  InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "type" | "min" | "max"
>) {
  const [draft, setDraft] = useState<string | null>(null);
  return (
    <input
      {...props}
      type="number"
      inputMode="numeric"
      min={1}
      max={max}
      value={draft ?? value}
      onFocus={(event) => event.target.select()}
      onChange={(event) => {
        setDraft(event.target.value);
        const typed = Math.floor(Number(event.target.value));
        if (typed >= 1) onChange(Math.min(typed, Math.max(1, max)));
      }}
      onBlur={() => setDraft(null)}
    />
  );
}
