"use client";

import { Mic, Sparkles, Square } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { isIOS } from "@/components/pwa";
import { ErrorNote, Spinner } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/Sheet";
import type { ParsedTransaction } from "@/lib/gemini/normalize";
import { joinText, PROBLEM_TEXT } from "@/lib/speech";
import { useSpeech } from "./useSpeech";

const EXAMPLE = "Sáng ăn phở 45k, gửi xe 5k, chiều nhận lương 15 củ";

interface VoiceSheetProps {
  initialText: string;
  onClose: () => void;
  onParsed: (items: ParsedTransaction[], text: string) => void;
  onManual: (text: string) => void;
}

export function VoiceSheet({ initialText, onClose, onParsed, onManual }: VoiceSheetProps) {
  const [text, setText] = useState(initialText);
  const [parsing, setParsing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const latest = useRef(initialText);
  const base = useRef(initialText);
  const input = useRef<HTMLTextAreaElement>(null);
  const request = useRef<AbortController | null>(null);

  const update = useCallback((value: string) => {
    latest.current = value.slice(0, 1000);
    setText(latest.current);
  }, []);
  const onSpeech = useCallback((session: string) => update(joinText(base.current, session)), [update]);
  const { status, slow, problem, start, finish, abort } = useSpeech(onSpeech);
  const active = status !== "idle";

  const listen = useCallback(() => {
    base.current = latest.current;
    setError(null);
    start();
  }, [start]);

  // Mở từ nút micro thì nghe ngay; mở để sửa câu cũ thì chờ người dùng.
  useEffect(() => {
    if (!initialText) listen();
    return () => request.current?.abort();
  }, [initialText, listen]);

  // Không dùng được micro thì đưa con trỏ vào ô chữ.
  useEffect(() => {
    if (problem && problem !== "no-speech" && problem !== "network") input.current?.focus();
  }, [problem]);

  async function parse() {
    setParsing(true);
    setError(null);
    await finish();
    const sentence = latest.current.trim();
    if (!sentence) {
      setParsing(false);
      setError("Chưa có nội dung. Hãy nói hoặc gõ một khoản thu chi.");
      return;
    }
    const controller = new AbortController();
    request.current = controller;
    try {
      const response = await fetch("/api/parse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: sentence }),
        signal: controller.signal,
      });
      const body = (await response.json().catch(() => null)) as
        | { transactions?: ParsedTransaction[]; error?: string }
        | null;
      if (controller.signal.aborted) return;
      if (!response.ok || !body?.transactions) {
        setError(body?.error ?? "Chưa phân tích được. Hãy thử lại hoặc nhập tay.");
      } else if (body.transactions.length === 0) {
        setError("Không thấy khoản thu chi nào trong câu này. Hãy sửa lại câu hoặc nhập tay.");
      } else {
        onParsed(body.transactions, sentence);
        return;
      }
    } catch {
      if (controller.signal.aborted) return;
      setError("Không có kết nối mạng. Câu của bạn vẫn còn đây, hãy thử lại.");
    }
    setParsing(false);
  }

  return (
    <Sheet
      title="Nói hoặc gõ"
      onClose={onClose}
      footer={
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={active ? () => void finish() : listen}
            disabled={parsing}
            aria-label={active ? "Dừng nghe" : "Bắt đầu nói"}
            className={`grid size-14 shrink-0 place-items-center rounded-full transition active:scale-95 disabled:opacity-60 ${
              active ? "bg-bad text-white" : "bg-accent-soft text-accent-ink"
            } ${status === "listening" ? "listening" : ""}`}
          >
            {active ? <Square size={20} fill="currentColor" /> : <Mic size={26} />}
          </button>
          <button type="button" onClick={parse} disabled={parsing || !text.trim()} className="btn-primary h-14 flex-1">
            {parsing ? <Spinner /> : <Sparkles size={20} aria-hidden />}
            {parsing ? "Đang tách giao dịch…" : "Phân tích"}
          </button>
        </div>
      }
    >
      <textarea
        ref={input}
        aria-label="Nội dung thu chi"
        rows={4}
        maxLength={1000}
        value={text}
        readOnly={parsing}
        placeholder={`Ví dụ: ${EXAMPLE}`}
        onChange={(e) => {
          abort();
          update(e.target.value);
        }}
        className="field h-auto resize-none py-3 text-lg leading-relaxed"
      />

      <div className="mt-2 grid gap-2" aria-live="polite">
        {active && (
          <p className="text-sm text-muted">
            {status === "listening"
              ? "Đang nghe… Nói xong thì bấm Phân tích."
              : slow
                ? "Micro chưa sẵn sàng. Nếu trình duyệt hỏi quyền, hãy bấm Cho phép, hoặc gõ vào ô trên."
                : "Đang bật micro…"}
          </p>
        )}
        {!active && !parsing && !problem && !error && text && (
          <p className="text-sm text-muted">Bấm micro để nói tiếp, hoặc sửa trực tiếp vào ô trên.</p>
        )}
        {problem && !active && !error && (
          <p role="alert" className="rounded-xl bg-warn-soft p-3 text-sm">
            {PROBLEM_TEXT[problem]}
            {isIOS() && " Trên iPhone, bạn có thể chạm vào ô rồi bấm biểu tượng micro trên bàn phím để đọc."}
          </p>
        )}
        {error && (
          <>
            <ErrorNote>{error}</ErrorNote>
            <button type="button" className="btn-soft" onClick={() => onManual(text.trim())}>
              Nhập tay
            </button>
          </>
        )}
      </div>
    </Sheet>
  );
}
