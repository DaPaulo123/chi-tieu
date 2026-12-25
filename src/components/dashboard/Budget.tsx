import { CircleAlert, TriangleAlert } from "lucide-react";
import type { BudgetStatus } from "@/lib/budget";
import { formatVND } from "@/lib/money";
import { BudgetEditor } from "./BudgetEditor";

/** Banner chỉ hiện khi sắp vượt hoặc đã vượt. */
export function BudgetBanner({ status }: { status: BudgetStatus }) {
  if (status.level === "warn") {
    return (
      <div role="alert" className="flex items-center gap-3 rounded-2xl border border-warn bg-warn-soft p-4">
        <TriangleAlert className="shrink-0" aria-hidden />
        <p>
          <b className="font-semibold">Sắp vượt ngân sách.</b> Đã dùng {status.percent}%, còn {formatVND(status.remaining)}.
        </p>
      </div>
    );
  }
  if (status.level === "over") {
    return (
      <div role="alert" className="flex items-center gap-3 rounded-2xl bg-bad p-4 text-white">
        <CircleAlert className="shrink-0" aria-hidden />
        <p>
          {status.remaining < 0 ? (
            <><b className="font-semibold">Đã vượt ngân sách</b> {formatVND(-status.remaining)}.</>
          ) : (
            <b className="font-semibold">Đã dùng hết ngân sách tháng.</b>
          )}
        </p>
      </div>
    );
  }
  return null;
}

const FILL = { none: "bg-series", ok: "bg-series", warn: "bg-warn", over: "bg-bad" };
const TRACK = { none: "bg-accent-soft", ok: "bg-accent-soft", warn: "bg-warn-soft", over: "bg-bad-soft" };

export function BudgetCard({ month, budget, spent, status }: {
  month: string;
  budget: number | null;
  spent: number;
  status: BudgetStatus;
}) {
  if (!budget) {
    return (
      <section className="card grid gap-3">
        <div>
          <h2 className="font-semibold">Ngân sách tháng</h2>
          <p className="text-sm text-muted">Đặt hạn mức để được báo trước khi chi quá tay.</p>
        </div>
        <BudgetEditor month={month} budget={null} />
      </section>
    );
  }
  return (
    <section className="card grid gap-2.5">
      <div className="flex items-center justify-between">
        <h2 className="font-semibold">Ngân sách tháng</h2>
        <BudgetEditor month={month} budget={budget} />
      </div>
      <div
        role="meter" aria-label="Ngân sách đã dùng" aria-valuemin={0} aria-valuemax={100}
        aria-valuenow={Math.min(status.percent, 100)} aria-valuetext={`${status.percent}%`}
        className={`h-3 overflow-hidden rounded-full ${TRACK[status.level]}`}
      >
        <div className={`h-full rounded-full ${FILL[status.level]}`} style={{ width: `${Math.min((spent / budget) * 100, 100)}%` }} />
      </div>
      <p className="flex flex-wrap justify-between gap-x-3 text-sm text-muted">
        <span><b className="font-semibold text-ink">{status.percent}%</b> của {formatVND(budget)}</span>
        <span>{status.remaining >= 0 ? `Còn ${formatVND(status.remaining)}` : `Vượt ${formatVND(-status.remaining)}`}</span>
      </p>
    </section>
  );
}
