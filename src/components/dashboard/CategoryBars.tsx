import Link from "next/link";
import { CategoryIcon } from "@/components/transactions/CategoryIcon";
import { categoryLabel } from "@/lib/categories";
import { formatVND } from "@/lib/money";
import type { MonthSummary } from "@/lib/summary";

/** Thanh ngang xếp hạng: dễ so sánh các danh mục hơn biểu đồ tròn trên màn hình nhỏ. */
export function CategoryBars({ month, data, total }: { month: string; data: MonthSummary["byCategory"]; total: number }) {
  const max = data[0]?.total ?? 1;
  return (
    <section className="card">
      <h2 className="mb-1 font-semibold">Chi theo danh mục</h2>
      <ul>
        {data.map(({ category, total: amount }) => (
          <li key={category}>
            <Link href={`/history?m=${month}&t=expense&c=${category}`} className="flex items-center gap-3 rounded-xl py-2">
              <CategoryIcon id={category} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span>{categoryLabel("expense", category)}</span>
                  <span className="font-medium tabular-nums">{formatVND(amount)}</span>
                </span>
                <span className="mt-1.5 flex items-center gap-2">
                  <span className="h-2 flex-1">
                    <span className="block h-full min-w-1 rounded-r bg-series" style={{ width: `${(amount / max) * 100}%` }} />
                  </span>
                  <span className="w-9 text-right text-xs text-muted tabular-nums">
                    {Math.round((amount / total) * 100) || "<1"}%
                  </span>
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
