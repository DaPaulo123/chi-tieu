/**
 * Ghép các đoạn nhận dạng của một phiên nghe thành một câu.
 * Chrome trên Android có thể trả nhiều đoạn, đoạn sau lặp lại toàn bộ đoạn trước;
 * khi `cumulative` bật, đoạn trước sẽ được thay chứ không nối thêm.
 */
export function mergeSegments(segments: string[], cumulative: boolean): string {
  const parts: string[] = [];
  for (const raw of segments) {
    const text = raw.trim();
    if (!text) continue;
    const last = parts.at(-1);
    if (cumulative && last && text.toLowerCase().startsWith(last.toLowerCase())) {
      parts[parts.length - 1] = text;
    } else {
      parts.push(text);
    }
  }
  return parts.join(" ");
}

export function joinText(base: string, addition: string): string {
  return [base.trim(), addition.trim()].filter(Boolean).join(" ");
}

export type SpeechProblem =
  | "unsupported"
  | "insecure"
  | "denied"
  | "blocked"
  | "no-mic"
  | "network"
  | "no-speech"
  | "unknown";

/** Mã lỗi của Web Speech API → loại lỗi của app. null: lỗi do app tự hủy, bỏ qua. */
export function problemFromCode(code: string): SpeechProblem | null {
  switch (code) {
    case "aborted":
      return null;
    case "not-allowed":
      return "denied";
    case "service-not-allowed":
    case "language-not-supported":
      return "blocked";
    case "audio-capture":
      return "no-mic";
    case "network":
      return "network";
    case "no-speech":
      return "no-speech";
    default:
      return "unknown";
  }
}

export const PROBLEM_TEXT: Record<SpeechProblem, string> = {
  unsupported: "Trình duyệt này không hỗ trợ nhận giọng nói. Bạn gõ vào ô trên nhé.",
  insecure: "Micro chỉ dùng được khi mở app qua HTTPS. Bạn gõ vào ô trên nhé.",
  denied: "App chưa được dùng micro. Mở cài đặt trang web của trình duyệt, cho phép Micro rồi thử lại.",
  blocked: "Thiết bị không cho app nhận giọng nói. Bạn gõ vào ô trên nhé.",
  "no-mic": "Không tìm thấy micro trên thiết bị.",
  network: "Nhận giọng nói cần có mạng. Kiểm tra kết nối rồi thử lại.",
  "no-speech": "Chưa nghe thấy gì. Bấm micro để nói lại.",
  unknown: "Micro gặp lỗi. Bấm micro để thử lại hoặc gõ vào ô trên.",
};
