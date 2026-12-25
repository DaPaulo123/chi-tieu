"use client";

import { useLayoutEffect, useRef } from "react";
import { formatAmountInput, parseAmountInput } from "@/lib/money";

interface AmountInputProps {
  value: number | null;
  onChange: (value: number | null) => void;
  label: string;
  invalid?: boolean;
  autoFocus?: boolean;
}

/** Ô nhập tiền tự chấm hàng nghìn khi gõ. */
export function AmountInput({ value, onChange, label, invalid, autoFocus }: AmountInputProps) {
  const ref = useRef<HTMLInputElement>(null);
  // Số chữ số nằm bên phải con trỏ, để đặt lại con trỏ sau khi thêm dấu chấm.
  const digitsAfter = useRef<number | null>(null);

  useLayoutEffect(() => {
    const input = ref.current;
    if (!input || digitsAfter.current === null || document.activeElement !== input) return;
    let pos = input.value.length;
    for (let left = digitsAfter.current; pos > 0 && left > 0; pos--) {
      if (/\d/.test(input.value[pos - 1]!)) left--;
    }
    input.setSelectionRange(pos, pos);
    digitsAfter.current = null;
  });

  return (
    <div
      className={`flex h-14 items-center gap-2 rounded-xl border bg-surface pr-2 pl-3 focus-within:outline-2 focus-within:outline-accent ${
        invalid ? "border-bad" : "border-line"
      }`}
    >
      <input
        ref={ref}
        aria-label={label}
        aria-invalid={invalid || undefined}
        data-autofocus={autoFocus || undefined}
        inputMode="numeric"
        autoComplete="off"
        placeholder="0"
        value={formatAmountInput(value)}
        onChange={(e) => {
          const caret = e.target.selectionStart ?? e.target.value.length;
          digitsAfter.current = e.target.value.slice(caret).replace(/\D/g, "").length;
          onChange(parseAmountInput(e.target.value));
        }}
        className="min-w-0 flex-1 bg-transparent text-2xl font-semibold outline-none placeholder:text-muted"
      />
      <span className="text-lg text-muted" aria-hidden>đ</span>
      <button
        type="button"
        onClick={() => value && onChange(parseAmountInput(`${value}000`))}
        disabled={!value || value > 999_999_999}
        aria-label="Thêm ba số 0"
        className="h-10 rounded-lg bg-raised px-3 text-sm font-medium disabled:opacity-50"
      >
        000
      </button>
    </div>
  );
}
