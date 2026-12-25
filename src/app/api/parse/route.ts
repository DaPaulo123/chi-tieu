import { ApiError } from "@google/genai";
import { z } from "zod";
import { todayVN } from "@/lib/date";
import { parseTransactions } from "@/lib/gemini/parse";
import { getUser } from "@/lib/supabase/server";

export const maxDuration = 30;

const bodySchema = z.object({ text: z.string().trim().min(1).max(1000) });

const fail = (status: number, error: string) => Response.json({ error }, { status });

export async function POST(request: Request) {
  if (!(await getUser())) return fail(401, "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại.");

  const body = bodySchema.safeParse(await request.json().catch(() => null));
  if (!body.success) return fail(400, "Nội dung trống hoặc dài quá 1.000 ký tự.");

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return fail(503, "Chưa cấu hình GEMINI_API_KEY trên server.");

  try {
    return Response.json({
      transactions: await parseTransactions(body.data.text, todayVN(), apiKey),
    });
  } catch (error) {
    // Không ghi nội dung người dùng nói vào log.
    const status = error instanceof ApiError ? error.status : undefined;
    const name = error instanceof Error ? error.name : "unknown";
    console.error("[parse] Gemini lỗi:", status ?? name, error instanceof ApiError ? error.message : "");

    if (name === "TimeoutError" || name === "AbortError")
      return fail(504, "AI phản hồi quá lâu. Hãy thử lại.");
    if (status === 429) return fail(429, "AI đang hết lượt dùng. Chờ một lát rồi thử lại.");
    if (status === 400 || status === 401 || status === 403 || status === 404)
      return fail(502, "Gemini từ chối yêu cầu. Kiểm tra lại GEMINI_API_KEY và GEMINI_MODEL.");
    return fail(502, "Chưa phân tích được. Hãy thử lại hoặc nhập tay.");
  }
}
