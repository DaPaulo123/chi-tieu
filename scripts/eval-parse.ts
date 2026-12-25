// Gửi các câu mẫu tới Gemini thật và so kết quả: npm run eval:parse
// Cần GEMINI_API_KEY trong .env.local. Mỗi lần chạy tốn khoảng 16 lượt gọi.
import { parseTransactions } from "../src/lib/gemini/parse";
import { addDays } from "../src/lib/date";

const TODAY = "2026-12-25"; // thứ sáu, cố định để kết quả so được
const YESTERDAY = addDays(TODAY, -1);

type Expected = [type: "expense" | "income", amount: number | null, category: string, date?: string];

const CASES: [sentence: string, expected: Expected[]][] = [
  ["Sáng ăn phở 45k, gửi xe 5k, chiều nhận lương 15 củ", [
    ["expense", 45_000, "food"], ["expense", 5_000, "transport"], ["income", 15_000_000, "salary"]]],
  ["đổ xăng 1 xị", [["expense", 100_000, "transport"]]],
  ["mua đôi giày 5 lít", [["expense", 500_000, "shopping"]]],
  ["hôm qua đóng tiền điện 1 triệu 250 hôm nay uống cà phê 35 nghìn", [
    ["expense", 1_250_000, "bills", YESTERDAY], ["expense", 35_000, "food"]]],
  ["được thưởng củ rưỡi", [["income", 1_500_000, "bonus"]]],
  ["mua thuốc trăm hai", [["expense", 120_000, "health"]]],
  ["trả tiền nhà 2 triệu rưỡi", [["expense", 2_500_000, "bills"]]],
  ["ăn trưa 45 ca", [["expense", 45_000, "food"]]],
  ["ăn bún bò 50", [["expense", 50_000, "food"]]],
  ["tối qua xem phim 180k ăn bắp rang 60k", [
    ["expense", 180_000, "entertainment", YESTERDAY], ["expense", 60_000, "food", YESTERDAY]]],
  ["thứ hai mua áo 300 nghìn", [["expense", 300_000, "shopping", "2026-12-21"]]],
  ["3 ly trà sữa mỗi ly 30k", [["expense", 90_000, "food"]]],
  ["đi Grab 50k à không 60k", [["expense", 60_000, "transport"]]],
  ["lãi chứng khoán 2 củ 3", [["income", 2_300_000, "investment"]]],
  ["mua sách", [["expense", null, "shopping"]]],
  ["hôm nay trời đẹp quá", []],
];

const apiKey = process.env.GEMINI_API_KEY;
if (!apiKey) throw new Error("Thiếu GEMINI_API_KEY trong .env.local");

async function check([sentence, expected]: (typeof CASES)[number]) {
  const want = expected.map(([type, amount, category, date = TODAY]) => `${type} ${amount} ${category} ${date}`);
  let got: string[];
  try {
    const items = await parseTransactions(sentence, TODAY, apiKey!);
    got = items.map((t) => `${t.type} ${t.amount} ${t.category} ${t.occurred_on}`);
  } catch (error) {
    got = [`LỖI: ${error instanceof Error ? error.message : error}`];
  }
  const ok = want.join("|") === got.join("|");
  console.log(`${ok ? "ĐÚNG" : "SAI "}  ${sentence}`);
  if (!ok) console.log(`      cần: ${want.join(" | ") || "(rỗng)"}\n      ra:  ${got.join(" | ") || "(rỗng)"}`);
  return ok;
}

// Chạy từng nhóm 4 câu để nhanh mà không vượt giới hạn gọi API.
let passed = 0;
for (let i = 0; i < CASES.length; i += 4) {
  passed += (await Promise.all(CASES.slice(i, i + 4).map(check))).filter(Boolean).length;
}
console.log(`\n${passed}/${CASES.length} câu đúng`);
process.exitCode = passed === CASES.length ? 0 : 1;
