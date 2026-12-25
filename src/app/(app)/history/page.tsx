import { EmptyState } from "@/components/EmptyState";
import { MonthSwitcher } from "@/components/MonthSwitcher";
import { Filters } from "@/components/transactions/Filters";
import { LoadMore } from "@/components/transactions/LoadMore";
import { TransactionRow } from "@/components/transactions/TransactionRow";
import { isCategoryOf, isTxType } from "@/lib/categories";
import { getDailyTotals, getTransactions } from "@/lib/data";
import { dayLabel, isValidMonth, monthOf, todayVN } from "@/lib/date";
import { formatSigned } from "@/lib/money";
import { sumOf } from "@/lib/summary";
import type { Transaction } from "@/lib/types";

export const metadata = { title: "Lịch sử · Chi Tiêu" };

const PAGE_SIZE = 50;

export default async function HistoryPage({ searchParams }: PageProps<"/history">) {
  const { m, t, c, n } = await searchParams;
  const today = todayVN();
  const currentMonth = monthOf(today);
  const month = isValidMonth(m) ? m : currentMonth;
  const type = isTxType(t) ? t : undefined;
  const category = type && typeof c === "string" && isCategoryOf(type, c) ? c : undefined;
  const limit = Math.min(Math.max(Number(n) || PAGE_SIZE, PAGE_SIZE), 5000);

  const [{ items, hasMore }, totals] = await Promise.all([
    getTransactions({ month, type, category }, limit),
    getDailyTotals(month),
  ]);

  const matching = totals.filter((r) => (!type || r.type === type) && (!category || r.category === category));
  const days = new Map<string, Transaction[]>();
  for (const tx of items) days.set(tx.occurred_on, [...(days.get(tx.occurred_on) ?? []), tx]);

  const more = new URLSearchParams({ m: month, n: String(limit + PAGE_SIZE) });
  if (type) more.set("t", type);
  if (category) more.set("c", category);

  return (
    <div className="mx-auto grid max-w-lg grid-cols-1 gap-3">
      <MonthSwitcher month={month} currentMonth={currentMonth} />
      <Filters type={type} category={category} />

      {items.length === 0 ? (
        <EmptyState>{type ? "Không có giao dịch nào khớp bộ lọc." : "Tháng này chưa có giao dịch."}</EmptyState>
      ) : (
        <>
          <p className="flex justify-between px-1 text-sm">
            {type !== "income" && <span className="text-muted">Chi <b className="font-semibold text-ink">{formatSigned(-sumOf(matching, "expense"))}</b></span>}
            {type !== "expense" && <span className="text-muted">Thu <b className="font-semibold text-ink">{formatSigned(sumOf(matching, "income"))}</b></span>}
          </p>
          {[...days].map(([date, list]) => (
            <section key={date}>
              <h2 className="px-1 pt-2 pb-1.5 text-sm text-muted">{dayLabel(date, today)}</h2>
              <ul className="divide-y divide-line overflow-hidden rounded-2xl bg-surface">
                {list.map((tx) => <li key={tx.id}><TransactionRow tx={tx} /></li>)}
              </ul>
            </section>
          ))}
          {hasMore && <LoadMore href={`/history?${more}`} />}
        </>
      )}
    </div>
  );
}
