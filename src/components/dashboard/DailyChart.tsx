"use client";

import { useState } from "react";
import { niceMax } from "@/lib/chart";
import { dayLabel } from "@/lib/date";
import { formatShort, formatVND } from "@/lib/money";

const HEIGHT = 136;

/** Chi theo ngày. Chạm, rê hoặc dùng phím mũi tên để xem từng ngày. */
export function DailyChart({ month, byDay, today }: { month: string; byDay: number[]; today: string }) {
  const [selected, setSelected] = useState<number | null>(null);
  const max = niceMax(Math.max(...byDay));
  const dateOf = (index: number) => `${month}-${String(index + 1).padStart(2, "0")}`;

  // Tháng hiện tại chỉ chia cho số ngày đã qua, để trung bình không bị thấp giả.
  const elapsed = today.startsWith(month) ? Number(today.slice(8)) : byDay.length;
  const average = Math.round(byDay.slice(0, elapsed).reduce((a, b) => a + b, 0) / elapsed);

  const pick = (e: React.PointerEvent<HTMLDivElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    const index = Math.floor(((e.clientX - box.left) / box.width) * byDay.length);
    setSelected(Math.max(0, Math.min(byDay.length - 1, index)));
  };
  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    setSelected((s) => Math.max(0, Math.min(byDay.length - 1, s === null ? elapsed - 1 : s + step)));
  };

  return (
    <section className="card">
      <h2 className="font-semibold">Chi theo ngày</h2>
      <p className="mb-3 text-sm text-muted" aria-live="polite">
        <b className="font-semibold text-ink">{formatVND(selected === null ? average : byDay[selected]!)}</b>{" "}
        {selected === null ? "trung bình mỗi ngày" : dayLabel(dateOf(selected), today)}
      </p>

      <div className="flex gap-2">
        <div className="relative w-9 shrink-0 text-right text-xs text-muted tabular-nums" style={{ height: HEIGHT }} aria-hidden>
          {[1, 0.5, 0].map((f) => (
            <span key={f} className="absolute right-0 -translate-y-1/2 whitespace-nowrap" style={{ top: `${(1 - f) * 100}%` }}>
              {f === 0 ? "0" : formatShort(max * f)}
            </span>
          ))}
        </div>
        <div className="min-w-0 flex-1">
          <div
            role="group" tabIndex={0} aria-label="Biểu đồ chi theo ngày, dùng phím mũi tên để xem từng ngày"
            className="relative touch-pan-y rounded select-none" style={{ height: HEIGHT }}
            onPointerDown={pick} onPointerMove={pick} onKeyDown={onKeyDown}
            onPointerLeave={(e) => e.pointerType === "mouse" && setSelected(null)}
            onBlur={() => setSelected(null)}
          >
            <div className="absolute inset-x-0 top-0 border-t border-line" />
            <div className="absolute inset-x-0 top-1/2 border-t border-line" />
            <div className="absolute inset-x-0 bottom-0 border-t border-axis" />
            <div className="absolute inset-0 flex items-end gap-0.5">
              {byDay.map((amount, i) => (
                <div key={i} className="flex h-full flex-1 items-end justify-center">
                  {amount > 0 && (
                    <div
                      className={`w-full max-w-6 rounded-t bg-series transition-opacity ${selected !== null && selected !== i ? "opacity-35" : ""}`}
                      style={{ height: `max(2px, ${(amount / max) * 100}%)` }}
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
          <div className="mt-1.5 flex gap-0.5 text-xs text-muted tabular-nums" aria-hidden>
            {byDay.map((_, i) => (
              <span key={i} className="flex w-0 flex-1 justify-center">
                {(i === 0 || ((i + 1) % 5 === 0 && i < 30)) && <span>{i + 1}</span>}
              </span>
            ))}
          </div>
        </div>
      </div>

      <table className="sr-only">
        <caption>Chi theo ngày</caption>
        <thead><tr><th>Ngày</th><th>Số tiền</th></tr></thead>
        <tbody>
          {byDay.map((amount, i) => amount > 0 && <tr key={i}><td>{i + 1}</td><td>{formatVND(amount)}</td></tr>)}
        </tbody>
      </table>
    </section>
  );
}
