"use client";

import { useQueryNav } from "@/components/MonthSwitcher";
import { CATEGORIES, TX_TYPES, TYPE_LABEL, type TxType } from "@/lib/categories";

export function Filters({ type, category }: { type?: TxType; category?: string }) {
  const { go, pending } = useQueryNav();
  const options = [["", "Tất cả"], ["expense", "Chi"], ["income", "Thu"]] as const;
  return (
    <div className={`grid grid-cols-2 gap-2 transition-opacity ${pending ? "opacity-60" : ""}`}>
      <div role="group" aria-label="Lọc theo loại" className="grid grid-cols-3 rounded-xl bg-raised p-1">
        {options.map(([value, label]) => (
          <button
            key={value} type="button" aria-pressed={(type ?? "") === value}
            onClick={() => go({ t: value || null, c: null })}
            className="h-10 rounded-lg text-sm font-medium text-muted aria-pressed:bg-toggle aria-pressed:text-ink aria-pressed:shadow-sm"
          >
            {label}
          </button>
        ))}
      </div>
      {/* "Khác" có ở cả hai loại, nên chọn danh mục thì đặt luôn loại. */}
      <select
        aria-label="Lọc theo danh mục" className="field" value={type && category ? `${type}:${category}` : ""}
        onChange={(e) => {
          const [t, c] = e.target.value.split(":");
          go(c ? { t: t!, c } : { c: null });
        }}
      >
        <option value="">Mọi danh mục</option>
        {TX_TYPES.filter((t) => !type || t === type).map((t) => (
          <optgroup key={t} label={TYPE_LABEL[t]}>
            {CATEGORIES[t].map((c) => <option key={c.id} value={`${t}:${c.id}`}>{c.label}</option>)}
          </optgroup>
        ))}
      </select>
    </div>
  );
}
