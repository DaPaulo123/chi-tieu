import type { TxType } from "./categories";
import { daysInMonth } from "./date";
import type { DailyTotal } from "./types";

export interface MonthSummary {
  expense: number;
  income: number;
  net: number;
  /** Chi theo danh mục, lớn nhất trước. */
  byCategory: { category: string; total: number }[];
  /** Chi theo từng ngày, phần tử 0 là ngày 1. */
  byDay: number[];
}

export function sumOf(rows: DailyTotal[], type: TxType): number {
  return rows.reduce((sum, r) => (r.type === type ? sum + r.total : sum), 0);
}

export function summarize(month: string, rows: DailyTotal[]): MonthSummary {
  const byDay = Array<number>(daysInMonth(month)).fill(0);
  const categories = new Map<string, number>();

  for (const row of rows) {
    if (row.type !== "expense") continue;
    const day = Number(row.occurred_on.slice(8)) - 1;
    byDay[day] = (byDay[day] ?? 0) + row.total;
    categories.set(row.category, (categories.get(row.category) ?? 0) + row.total);
  }

  const expense = sumOf(rows, "expense");
  const income = sumOf(rows, "income");
  return {
    expense,
    income,
    net: income - expense,
    byCategory: [...categories]
      .map(([category, total]) => ({ category, total }))
      .sort((a, b) => b.total - a.total),
    byDay,
  };
}
