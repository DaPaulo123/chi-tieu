import { BudgetBanner, BudgetCard } from "@/components/dashboard/Budget";
import { CategoryBars } from "@/components/dashboard/CategoryBars";
import { DailyChart } from "@/components/dashboard/DailyChart";
import { EmptyState } from "@/components/EmptyState";
import { MonthSwitcher } from "@/components/MonthSwitcher";
import { budgetStatus } from "@/lib/budget";
import { getBudget, getDailyTotals } from "@/lib/data";
import { isValidMonth, monthOf, todayVN } from "@/lib/date";
import { formatSigned, formatVND } from "@/lib/money";
import { summarize } from "@/lib/summary";

export default async function DashboardPage({ searchParams }: PageProps<"/">) {
  const { m } = await searchParams;
  const today = todayVN();
  const currentMonth = monthOf(today);
  const month = isValidMonth(m) ? m : currentMonth;

  const [rows, budget] = await Promise.all([getDailyTotals(month), getBudget(month)]);
  const summary = summarize(month, rows);
  const status = budgetStatus(summary.expense, budget);

  return (
    <div className="grid grid-cols-1 gap-3 md:gap-4">
      <MonthSwitcher month={month} currentMonth={currentMonth} />
      <BudgetBanner status={status} />

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
        <section className="card grid content-between gap-4">
          <div>
            <h2 className="text-sm text-muted">Tổng chi</h2>
            <p className="text-4xl font-semibold tracking-tight">{formatVND(summary.expense)}</p>
          </div>
          <dl className="flex flex-wrap gap-x-8 gap-y-2">
            <div>
              <dt className="text-sm text-muted">Tổng thu</dt>
              <dd className="text-lg font-semibold">{formatVND(summary.income)}</dd>
            </div>
            <div>
              <dt className="text-sm text-muted">Chênh lệch</dt>
              <dd className={`text-lg font-semibold ${summary.net > 0 ? "text-good" : summary.net < 0 ? "text-bad-ink" : ""}`}>
                {formatSigned(summary.net)}
              </dd>
            </div>
          </dl>
        </section>
        <BudgetCard month={month} budget={budget} spent={summary.expense} status={status} />
      </div>

      {rows.length === 0 ? (
        <EmptyState>Tháng này chưa có giao dịch. Thử nói “ăn sáng 30k, đổ xăng 1 xị”.</EmptyState>
      ) : summary.expense > 0 && (
        <div className="grid grid-cols-1 items-start gap-3 md:grid-cols-2 md:gap-4">
          <DailyChart key={month} month={month} byDay={summary.byDay} today={today} />
          <CategoryBars month={month} data={summary.byCategory} total={summary.expense} />
        </div>
      )}
    </div>
  );
}
