import { describe, expect, it } from "vitest";
import { normalizeResponse } from "@/lib/gemini/normalize";
import { buildSystemPrompt } from "@/lib/gemini/prompt";

const TODAY = "2026-12-25";
const one = (over: object) => ({
  transactions: [{ type: "expense", amount: 45_000, category: "food", note: "Ăn phở", date: TODAY, ...over }],
});
const first = (over: object) => normalizeResponse(one(over), TODAY)[0];

describe("kiểm tra JSON từ AI", () => {
  it("giữ nguyên dữ liệu đúng", () => {
    expect(first({})).toEqual({
      type: "expense", amount: 45_000, category: "food", note: "Ăn phở", occurred_on: TODAY,
    });
  });
  it.each([[null], [0], [-5], [1.5], ["45k"], [undefined], [1e15]])("số tiền %s → để trống", (amount) => {
    expect(first({ amount })?.amount).toBeNull();
  });
  it("danh mục không hợp với loại → Khác", () => {
    expect(first({ type: "income", category: "food" })?.category).toBe("other");
    expect(first({ category: "linh tinh" })?.category).toBe("other");
  });
  it("ngày sai → hôm nay", () => {
    expect(first({ date: "2026-02-30" })?.occurred_on).toBe(TODAY);
    expect(first({ date: "hôm qua" })?.occurred_on).toBe(TODAY);
  });
  it("bỏ mục hỏng nhưng giữ mục tốt", () => {
    const raw = { transactions: [{ type: "??" }, one({}).transactions[0]] };
    expect(normalizeResponse(raw, TODAY)).toHaveLength(1);
  });
  it("mảng rỗng là hợp lệ, sai cấu trúc thì ném lỗi", () => {
    expect(normalizeResponse({ transactions: [] }, TODAY)).toEqual([]);
    expect(() => normalizeResponse([], TODAY)).toThrow();
    expect(() => normalizeResponse({ transactions: [{ type: "??" }] }, TODAY)).toThrow();
  });
});

it("prompt có lịch đúng thứ", () => {
  const prompt = buildSystemPrompt(TODAY);
  expect(prompt).toContain("2026-12-25: Thứ sáu (hôm nay)");
  expect(prompt).toContain("2026-12-24: Thứ năm (hôm qua)");
});
