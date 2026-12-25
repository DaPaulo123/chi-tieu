"use client";

import { Trash2 } from "lucide-react";
import { useRef } from "react";
import { AmountInput } from "@/components/ui/AmountInput";
import { CATEGORIES, normalizeCategory, TX_TYPES, TYPE_LABEL, type TxType } from "@/lib/categories";
import type { Draft } from "@/lib/types";

interface DraftCardProps {
  draft: Draft;
  index: number;
  showErrors: boolean;
  autoFocus?: boolean;
  onChange: (draft: Draft) => void;
  onRemove?: () => void;
}

export function DraftCard({ draft, index, showErrors, autoFocus, onChange, onRemove }: DraftCardProps) {
  const set = (patch: Partial<Draft>) => onChange({ ...draft, ...patch });
  // Nhớ danh mục của từng loại, để bấm nhầm Thu/Chi rồi bấm lại thì không mất lựa chọn.
  const remembered = useRef<Partial<Record<TxType, string>>>({});
  const switchType = (type: TxType) => {
    if (type === draft.type) return;
    remembered.current[draft.type] = draft.category;
    set({ type, category: remembered.current[type] ?? normalizeCategory(type, draft.category) });
  };
  const missingAmount = showErrors && draft.amount === null;

  return (
    <fieldset className="card grid min-w-0 grid-cols-1 gap-2" data-draft={draft.id}>
      <legend className="sr-only">Giao dịch {index + 1}</legend>
      <div className="flex items-center gap-2">
        <div className="grid flex-1 grid-cols-2 rounded-xl bg-raised p-1" role="group" aria-label="Loại">
          {TX_TYPES.map((type) => (
            <button
              key={type}
              type="button"
              aria-pressed={draft.type === type}
              onClick={() => switchType(type)}
              className="h-10 rounded-lg text-sm font-medium text-muted aria-pressed:bg-toggle aria-pressed:text-ink aria-pressed:shadow-sm"
            >
              {TYPE_LABEL[type]}
            </button>
          ))}
        </div>
        {onRemove && (
          <button type="button" onClick={onRemove} aria-label={`Bỏ giao dịch ${index + 1}`} className="grid size-11 place-items-center rounded-xl text-muted">
            <Trash2 size={20} />
          </button>
        )}
      </div>

      <AmountInput label="Số tiền" value={draft.amount} invalid={missingAmount} autoFocus={autoFocus} onChange={(amount) => set({ amount })} />
      {missingAmount && <p className="text-sm text-bad-ink">Nhập số tiền cho khoản này.</p>}

      <div className="grid grid-cols-2 gap-2">
        <select aria-label="Danh mục" className="field" value={draft.category} onChange={(e) => set({ category: e.target.value })}>
          {CATEGORIES[draft.type].map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
        <input
          type="date" aria-label="Ngày" className="field appearance-none" required value={draft.occurred_on}
          onChange={(e) => e.target.value && set({ occurred_on: e.target.value })}
        />
      </div>
      <input
        aria-label="Ghi chú" placeholder="Ghi chú" maxLength={200} className="field" value={draft.note}
        onChange={(e) => set({ note: e.target.value })}
      />
    </fieldset>
  );
}
