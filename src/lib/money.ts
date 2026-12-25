export const MAX_AMOUNT = 999_999_999_999;

const full = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 0 });
const short = new Intl.NumberFormat("vi-VN", { maximumFractionDigits: 1 });

/** 45000 → "45.000đ" */
export function formatVND(amount: number): string {
  return `${amount < 0 ? "−" : ""}${full.format(Math.abs(amount))}đ`;
}

/** Có dấu: "+15.000.000đ" / "−45.000đ" */
export function formatSigned(amount: number): string {
  return amount > 0 ? `+${formatVND(amount)}` : formatVND(amount);
}

/** Dạng gọn cho trục biểu đồ: 45k, 1,2tr, 3 tỷ */
export function formatShort(amount: number): string {
  if (amount >= 1_000_000_000) return `${short.format(amount / 1_000_000_000)} tỷ`;
  if (amount >= 1_000_000) return `${short.format(amount / 1_000_000)}tr`;
  if (amount >= 1_000) return `${short.format(amount / 1_000)}k`;
  return short.format(amount);
}

/** Chuỗi người dùng gõ → số đồng. Chỉ giữ chữ số; rỗng hoặc 0 → null. */
export function parseAmountInput(input: string): number | null {
  const digits = input.replace(/\D/g, "").slice(0, 12);
  const value = Number(digits);
  return value > 0 ? value : null;
}

/** 45000 → "45.000" (dùng trong ô nhập) */
export function formatAmountInput(amount: number | null): string {
  return amount === null ? "" : full.format(amount);
}
