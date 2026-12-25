import { z } from "zod";
import { normalizeCategory, TX_TYPES } from "../categories";
import { isValidDate } from "../date";
import { MAX_AMOUNT } from "../money";
import type { Draft } from "../types";
import { MAX_TRANSACTIONS } from "./prompt";

export type ParsedTransaction = Omit<Draft, "id">;

const responseSchema = z.object({ transactions: z.array(z.unknown()) });

/**
 * Kiểm tra lại JSON từ AI. Trường nào sai thì đưa về giá trị an toàn để người dùng
 * sửa ở màn xem trước; riêng số tiền sai thì để trống chứ không đoán.
 * Ném lỗi nếu cả phản hồi không đúng dạng.
 */
export function normalizeResponse(raw: unknown, today: string): ParsedTransaction[] {
  const itemSchema = z.object({
    type: z.enum(TX_TYPES),
    amount: z.number().int().positive().max(MAX_AMOUNT).nullable().catch(null),
    category: z.string().catch("other"),
    note: z.string().catch(""),
    date: z.string().refine(isValidDate).catch(today),
  });

  const items = responseSchema.parse(raw).transactions;
  const result: ParsedTransaction[] = [];
  for (const item of items.slice(0, MAX_TRANSACTIONS)) {
    const parsed = itemSchema.safeParse(item);
    if (!parsed.success) continue;
    const { type, amount, category, note, date } = parsed.data;
    result.push({
      type,
      amount,
      category: normalizeCategory(type, category),
      note: note.trim().slice(0, 200),
      occurred_on: date,
    });
  }
  if (items.length > 0 && result.length === 0) throw new Error("AI trả về dữ liệu không hợp lệ");
  return result;
}
