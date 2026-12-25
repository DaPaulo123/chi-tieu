import { describe, expect, it } from "vitest";
import { budgetStatus } from "@/lib/budget";
import { niceMax } from "@/lib/chart";
import { addDays, addMonths, dayLabel, daysInMonth, isValidDate, isValidMonth, monthRange, todayVN } from "@/lib/date";
import { formatAmountInput, formatShort, formatSigned, formatVND, parseAmountInput } from "@/lib/money";
import { summarize } from "@/lib/summary";

describe("tiền", () => {
  it("định dạng kiểu Việt Nam", () => {
    expect(formatVND(45_000)).toBe("45.000đ");
    expect(formatVND(-1_250_000)).toBe("−1.250.000đ");
    expect(formatSigned(15_000_000)).toBe("+15.000.000đ");
    expect(formatSigned(0)).toBe("0đ");
    expect(formatShort(45_000)).toBe("45k");
    expect(formatShort(1_200_000)).toBe("1,2tr");
    expect(formatShort(3_000_000_000)).toBe("3 tỷ");
  });
  it("đọc ô nhập", () => {
    expect(parseAmountInput("1.250.000")).toBe(1_250_000);
    expect(parseAmountInput("")).toBeNull();
    expect(parseAmountInput("000")).toBeNull();
    expect(parseAmountInput("9".repeat(20))).toBe(999_999_999_999);
    expect(formatAmountInput(45_000)).toBe("45.000");
    expect(formatAmountInput(null)).toBe("");
  });
});

describe("ngày", () => {
  it("lấy hôm nay theo giờ Việt Nam, không theo UTC", () => {
    expect(todayVN(new Date("2026-12-31T17:30:00Z"))).toBe("2027-01-01");
    expect(todayVN(new Date("2026-12-31T16:59:00Z"))).toBe("2026-12-31");
  });
  it("cộng trừ qua ranh giới tháng và năm", () => {
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(addMonths("2026-12", 1)).toBe("2027-01");
    expect(addMonths("2026-01", -1)).toBe("2025-12");
    expect(daysInMonth("2028-02")).toBe(29);
    expect(monthRange("2026-12")).toEqual({ from: "2026-12-01", to: "2027-01-01" });
  });
  it("kiểm tra hợp lệ", () => {
    expect(isValidDate("2026-02-30")).toBe(false);
    expect(isValidDate("2026-02-28")).toBe(true);
    expect(isValidMonth("2026-13")).toBe(false);
    expect(isValidMonth(["2026-12"])).toBe(false);
  });
  it("nhãn ngày", () => {
    expect(dayLabel("2026-12-25", "2026-12-25")).toBe("Hôm nay");
    expect(dayLabel("2026-12-24", "2026-12-25")).toBe("Hôm qua");
    expect(dayLabel("2026-12-23", "2026-12-25")).toBe("Thứ tư, 23/12");
  });
});

describe("ngân sách", () => {
  it.each([
    [0, "ok", 0],
    [79_999, "ok", 79],
    [80_000, "warn", 80],
    [99_999, "warn", 99],
    [100_000, "over", 100],
    [125_000, "over", 125],
  ])("chi %i trên hạn mức 100.000", (spent, level, percent) => {
    expect(budgetStatus(spent, 100_000)).toEqual({ level, percent, remaining: 100_000 - spent });
  });
  it("chưa đặt hạn mức", () => {
    expect(budgetStatus(50_000, null).level).toBe("none");
  });
});

it("tổng hợp tháng", () => {
  const s = summarize("2026-02", [
    { occurred_on: "2026-02-01", type: "expense", category: "food", total: 45_000 },
    { occurred_on: "2026-02-01", type: "expense", category: "transport", total: 5_000 },
    { occurred_on: "2026-02-28", type: "expense", category: "transport", total: 100_000 },
    { occurred_on: "2026-02-28", type: "income", category: "salary", total: 15_000_000 },
  ]);
  expect(s).toMatchObject({ expense: 150_000, income: 15_000_000, net: 14_850_000 });
  expect(s.byCategory).toEqual([
    { category: "transport", total: 105_000 },
    { category: "food", total: 45_000 },
  ]);
  expect(s.byDay).toHaveLength(28);
  expect([s.byDay[0], s.byDay[27]]).toEqual([50_000, 100_000]);
});

it("đỉnh trục biểu đồ luôn tròn số và không thấp hơn dữ liệu", () => {
  expect([0, 45_000, 100_000, 130_000, 7_200_000].map(niceMax)).toEqual([1, 50_000, 100_000, 200_000, 8_000_000]);
});
