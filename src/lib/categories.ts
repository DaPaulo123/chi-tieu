export const TX_TYPES = ["expense", "income"] as const;
export type TxType = (typeof TX_TYPES)[number];

export const TYPE_LABEL: Record<TxType, string> = {
  expense: "Chi tiêu",
  income: "Thu nhập",
};

// Danh sách này đi đôi với transactions_category_check trong supabase/schema.sql
export const CATEGORIES = {
  expense: [
    { id: "food", label: "Ăn uống" },
    { id: "transport", label: "Di chuyển" },
    { id: "shopping", label: "Mua sắm" },
    { id: "bills", label: "Hóa đơn" },
    { id: "entertainment", label: "Giải trí" },
    { id: "health", label: "Sức khỏe" },
    { id: "other", label: "Khác" },
  ],
  income: [
    { id: "salary", label: "Lương" },
    { id: "bonus", label: "Thưởng" },
    { id: "investment", label: "Đầu tư" },
    { id: "other", label: "Khác" },
  ],
} as const satisfies Record<TxType, readonly { id: string; label: string }[]>;

export const ALL_CATEGORY_IDS = [
  ...new Set([...CATEGORIES.expense, ...CATEGORIES.income].map((c) => c.id)),
];

export function isTxType(value: unknown): value is TxType {
  return value === "expense" || value === "income";
}

export function isCategoryOf(type: TxType, id: string): boolean {
  return CATEGORIES[type].some((c) => c.id === id);
}

export function categoryLabel(type: TxType, id: string): string {
  return CATEGORIES[type].find((c) => c.id === id)?.label ?? "Khác";
}

/** Giữ danh mục nếu hợp với loại, nếu không thì về "Khác". */
export function normalizeCategory(type: TxType, id: string): string {
  return isCategoryOf(type, id) ? id : "other";
}
