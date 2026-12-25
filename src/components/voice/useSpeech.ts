"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { mergeSegments, problemFromCode, type SpeechProblem } from "@/lib/speech";

// TypeScript chưa có đủ kiểu cho Web Speech API, chỉ khai báo phần dùng tới.
interface Recognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type RecognitionCtor = new () => Recognition;

function getRecognition(): RecognitionCtor | undefined {
  const w = window as unknown as Record<string, RecognitionCtor | undefined>;
  return w.SpeechRecognition ?? w.webkitSpeechRecognition;
}

/** Micro không bắt đầu sau khoảng này thì gợi ý người dùng gõ. */
const START_HINT_MS = 5_000;
/** Đang nghe mà không có chữ nào thì dừng (iOS có lúc treo mà không báo lỗi). */
const SILENCE_MS = 12_000;
const FINISH_MS = 1_500;

export type SpeechStatus = "idle" | "starting" | "listening";

export function useSpeech(onText: (sessionText: string) => void) {
  const [status, setStatus] = useState<SpeechStatus>("idle");
  const [slow, setSlow] = useState(false);
  const [problem, setProblem] = useState<SpeechProblem | null>(null);
  const current = useRef<Recognition | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const onEnded = useRef<(() => void) | null>(null);

  const reset = useCallback(() => {
    clearTimeout(timer.current);
    current.current = null;
    setStatus("idle");
    setSlow(false);
    onEnded.current?.();
    onEnded.current = null;
  }, []);

  /** Dừng ngay, bỏ phần chưa nhận dạng xong. */
  const abort = useCallback(() => {
    const recognition = current.current;
    reset();
    recognition?.abort();
  }, [reset]);

  /** Dừng và chờ đoạn chữ cuối cùng về. */
  const finish = useCallback(async () => {
    const recognition = current.current;
    if (!recognition) return;
    const ended = new Promise<void>((resolve) => (onEnded.current = resolve));
    recognition.stop();
    await Promise.race([ended, new Promise((resolve) => setTimeout(resolve, FINISH_MS))]);
    if (current.current === recognition) abort();
  }, [abort]);

  const start = useCallback(() => {
    if (current.current) return;
    const fail = (reason: SpeechProblem) => {
      const recognition = current.current;
      reset();
      setProblem(reason);
      recognition?.abort();
    };

    setProblem(null);
    if (!window.isSecureContext) return fail("insecure");
    const Ctor = getRecognition();
    if (!Ctor) return fail("unsupported");

    const android = /Android/i.test(navigator.userAgent);
    const recognition = new Ctor();
    recognition.lang = "vi-VN";
    recognition.interimResults = true;
    // Chế độ nghe liên tục trên Android bị lặp chữ, nên ở đó nghe từng câu.
    recognition.continuous = !android;

    // Mọi sự kiện đến từ phiên cũ đều bị bỏ qua.
    const active = () => current.current === recognition;
    const waitForSpeech = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(() => active() && fail("no-speech"), SILENCE_MS);
    };

    recognition.onstart = () => {
      if (!active()) return;
      setSlow(false);
      setStatus("listening");
      waitForSpeech();
    };
    recognition.onresult = (event) => {
      if (!active()) return;
      clearTimeout(timer.current);
      const segments = Array.from(event.results, (result) => result[0]?.transcript ?? "");
      onText(mergeSegments(segments, android));
    };
    recognition.onerror = (event) => {
      if (!active()) return;
      const reason = problemFromCode(event.error);
      if (reason) fail(reason);
      else reset();
    };
    recognition.onend = () => active() && reset();

    current.current = recognition;
    setStatus("starting");
    timer.current = setTimeout(() => active() && setSlow(true), START_HINT_MS);
    try {
      recognition.start();
    } catch {
      fail("unknown");
    }
  }, [onText, reset]);

  useEffect(() => abort, [abort]);

  return { status, slow, problem, start, finish, abort };
}
