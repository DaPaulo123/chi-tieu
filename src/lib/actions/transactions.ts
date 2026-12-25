"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { isCategoryOf, TX_TYPES } from "@/lib/categories";
import { isValidDate, isValidMonth } from "@/lib/date";
import { MAX_AMOUNT } from "@/lib/money";
import { createClient, getUser } from "@/lib/supabase/server";
import type { ActionResult, Transaction } from "@/lib/types";

const SESSION_EXPIRED = "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.";

const transactionSchema = z
  .object({
    id: z.uuid(),
    type: z.enum(TX_TYPES),
    amount: z.number().int().positive().max(MAX_AMOUNT),
    category: z.string(),
    note: z.string().trim().max(200),
    occurred_on: z.string().refine(isValidDate),
  })
  .refine((t) => isCategoryOf(t.type, t.category));

/**
 * Thêm mới hoặc cập nhật. Id do máy người dùng tạo sẵn, nên bấm lưu lại
 * sau khi rớt mạng sẽ ghi đè chứ không tạo bản ghi trùng.
 */
export async function saveTransactions(input: Transaction[]): Promise<ActionResult> {
  const parsed = z.array(transactionSchema).min(1).max(50).safeParse(input);
  if (!parsed.success) return { ok: false, error: "Có giao dịch chưa hợp lệ. Hãy kiểm tra lại." };
  if (!(await getUser())) return { ok: false, error: SESSION_EXPIRED };

  const supabase = await createClient();
  const { error } = await supabase.from("transactions").upsert(parsed.data, { onConflict: "id" });
  if (error) {
    console.error("[transactions] lưu lỗi:", error.code, error.message);
    return { ok: false, error: "Chưa lưu được. Hãy thử lại." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  if (!z.uuid().safeParse(id).success) return { ok: false, error: "Giao dịch không hợp lệ." };
  if (!(await getUser())) return { ok: false, error: SESSION_EXPIRED };

  const supabase = await createClient();
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) {
    console.error("[transactions] xóa lỗi:", error.code, error.message);
    return { ok: false, error: "Chưa xóa được. Hãy thử lại." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}

/** amount = 0 nghĩa là tắt ngân sách kể từ tháng này. */
export async function saveBudget(month: string, amount: number): Promise<ActionResult> {
  const valid = isValidMonth(month) && Number.isInteger(amount) && amount >= 0 && amount <= MAX_AMOUNT;
  if (!valid) return { ok: false, error: "Hạn mức không hợp lệ." };
  if (!(await getUser())) return { ok: false, error: SESSION_EXPIRED };

  const supabase = await createClient();
  const { error } = await supabase
    .from("budgets")
    .upsert({ month: `${month}-01`, amount }, { onConflict: "user_id,month" });
  if (error) {
    console.error("[budgets] lưu lỗi:", error.code, error.message);
    return { ok: false, error: "Chưa lưu được hạn mức. Hãy thử lại." };
  }
  revalidatePath("/", "layout");
  return { ok: true };
}
