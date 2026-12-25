"use client";

import { Pencil } from "lucide-react";
import { useState, useTransition } from "react";
import { AmountInput } from "@/components/ui/AmountInput";
import { ErrorNote, Spinner } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/Sheet";
import { saveBudget } from "@/lib/actions/transactions";
import { monthLabel } from "@/lib/date";
import type { ActionResult } from "@/lib/types";

export function BudgetEditor({ month, budget }: { month: string; budget: number | null }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      {budget ? (
        <button type="button" onClick={() => setOpen(true)} className="-my-2 flex min-h-11 items-center gap-1.5 text-sm text-accent-ink">
          <Pencil size={14} aria-hidden /> Sửa
        </button>
      ) : (
        <button type="button" onClick={() => setOpen(true)} className="btn-soft w-full">Đặt hạn mức</button>
      )}
      {open && <BudgetSheet month={month} budget={budget} onClose={() => setOpen(false)} />}
    </>
  );
}

function BudgetSheet({ month, budget, onClose }: { month: string; budget: number | null; onClose: () => void }) {
  const [amount, setAmount] = useState(budget);
  const [error, setError] = useState<string | null>(null);
  const [busy, startTransition] = useTransition();

  const save = (value: number) =>
    startTransition(async () => {
      const result = await saveBudget(month, value).catch(
        (): ActionResult => ({ ok: false, error: "Mất kết nối. Hãy thử lại." }),
      );
      if (result.ok) onClose();
      else setError(result.error);
    });

  return (
    <Sheet
      title="Hạn mức chi tiêu tháng"
      onClose={onClose}
      footer={
        <div className="flex gap-3">
          {budget && (
            <button type="button" className="btn-soft" disabled={busy} onClick={() => save(0)}>Tắt hạn mức</button>
          )}
          <button type="button" className="btn-primary flex-1" disabled={busy || !amount} onClick={() => amount && save(amount)}>
            {busy && <Spinner />} Lưu
          </button>
        </div>
      }
    >
      <div className="grid grid-cols-1 gap-3">
        <AmountInput label="Hạn mức chi tiêu tháng" value={amount} onChange={setAmount} autoFocus />
        <p className="text-sm text-muted">
          Áp dụng từ {monthLabel(month).toLowerCase()} cho tới khi bạn đổi. App cảnh báo khi chi đạt 80% và 100%.
        </p>
        {error && <ErrorNote>{error}</ErrorNote>}
      </div>
    </Sheet>
  );
}
