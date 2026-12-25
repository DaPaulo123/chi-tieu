export const WARN_PERCENT = 80;

export type BudgetLevel = "none" | "ok" | "warn" | "over";

export interface BudgetStatus {
  level: BudgetLevel;
  /** Phần trăm đã dùng, làm tròn xuống để không báo 80%/100% sớm hơn thực tế. */
  percent: number;
  /** Còn lại; âm nghĩa là đã vượt. */
  remaining: number;
}

export function budgetStatus(spent: number, limit: number | null): BudgetStatus {
  if (!limit) return { level: "none", percent: 0, remaining: 0 };
  const level =
    spent >= limit ? "over" : spent * 100 >= limit * WARN_PERCENT ? "warn" : "ok";
  return { level, percent: Math.floor((spent * 100) / limit), remaining: limit - spent };
}
