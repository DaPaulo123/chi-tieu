import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import { buildSystemPrompt, RESPONSE_SCHEMA } from "./prompt";
import { normalizeResponse, type ParsedTransaction } from "./normalize";

const DEFAULT_MODEL = "gemini-3.8-flash";
const TIMEOUT_MS = 15_000;

/** Gọi Gemini để tách câu nói thành giao dịch. 15 giây là tổng thời gian, gồm cả lần thử lại. */
export async function parseTransactions(
  text: string,
  today: string,
  apiKey: string,
): Promise<ParsedTransaction[]> {
  const ai = new GoogleGenAI({ apiKey });
  const response = await ai.models.generateContent({
    model: process.env.GEMINI_MODEL || DEFAULT_MODEL,
    contents: text,
    config: {
      systemInstruction: buildSystemPrompt(today),
      responseMimeType: "application/json",
      responseJsonSchema: RESPONSE_SCHEMA,
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
      abortSignal: AbortSignal.timeout(TIMEOUT_MS),
      httpOptions: {
        retryOptions: { attempts: 2, initialDelay: 0.6, httpStatusCodes: [500, 502, 503, 504] },
      },
    },
  });
  return normalizeResponse(JSON.parse(response.text ?? ""), today);
}
