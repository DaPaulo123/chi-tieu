import "server-only";
import { isTxType } from "./categories";
import { monthRange } from "./date";
import { createClient } from "./supabase/server";
import type { DailyTotal, Transaction } from "./types";

// Supabase mặc định trả tối đa 1.000 dòng mỗi lần gọi.
const PAGE = 1000;

export async function getDailyTotals(month: string): Promise<DailyTotal[]> {
  const supabase = await createClient();
  const { from, to } = monthRange(month);
  // Tối đa 31 ngày × 11 danh mục = 341 dòng nên không chạm giới hạn trên.
  const { data, error } = await supabase
    .from("daily_totals")
    .select("occurred_on, type, category, total")
    .gte("occurred_on", from)
    .lt("occurred_on", to);
  if (error) throw new Error(`Không tải được thống kê: ${error.message}`);
  return data as DailyTotal[];
}

/** Hạn mức có hiệu lực trong tháng: của tháng đó, hoặc của tháng gần nhất trước đó. */
export async function getBudget(month: string): Promise<number | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("budgets")
    .select("amount")
    .lte("month", `${month}-01`)
    .order("month", { ascending: false })
    .limit(1);
  if (error) throw new Error(`Không tải được ngân sách: ${error.message}`);
  return data[0]?.amount || null;
}

export interface TxFilter {
  month: string;
  type?: string;
  category?: string;
}

export async function getTransactions(
  { month, type, category }: TxFilter,
  limit: number,
): Promise<{ items: Transaction[]; hasMore: boolean }> {
  const supabase = await createClient();
  const { from, to } = monthRange(month);
  const items: Transaction[] = [];

  // Lấy dư một dòng để biết còn dữ liệu hay không.
  while (items.length <= limit) {
    let query = supabase
      .from("transactions")
      .select("id, type, amount, category, note, occurred_on")
      .gte("occurred_on", from)
      .lt("occurred_on", to);
    if (isTxType(type)) query = query.eq("type", type);
    if (category) query = query.eq("category", category);

    const size = Math.min(PAGE, limit + 1 - items.length);
    const { data, error } = await query
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false })
      .order("id")
      .range(items.length, items.length + size - 1);
    if (error) throw new Error(`Không tải được giao dịch: ${error.message}`);
    items.push(...(data as Transaction[]));
    if (data.length < size) break;
  }
  return { items: items.slice(0, limit), hasMore: items.length > limit };
}
