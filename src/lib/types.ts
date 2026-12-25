import type { TxType } from "./categories";

export interface Transaction {
  id: string;
  type: TxType;
  amount: number;
  category: string;
  note: string;
  occurred_on: string;
}

/** Thẻ đang sửa: số tiền có thể còn trống. */
export type Draft = Omit<Transaction, "amount"> & { amount: number | null };

export interface DailyTotal {
  occurred_on: string;
  type: TxType;
  category: string;
  total: number;
}

export type ActionResult = { ok: true } | { ok: false; error: string };
