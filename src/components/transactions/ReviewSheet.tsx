"use client";

import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState, useTransition } from "react";
import { ConfirmBar, ErrorNote, Spinner } from "@/components/ui/misc";
import { Sheet } from "@/components/ui/Sheet";
import { deleteTransaction, saveTransactions } from "@/lib/actions/transactions";
import { formatSigned } from "@/lib/money";
import type { ActionResult, Draft, Transaction } from "@/lib/types";
import { DraftCard } from "./DraftCard";
import { blankDraft } from "./draft";

interface ReviewSheetProps {
  initial: Draft[];
  mode: "preview" | "add" | "edit";
  /** Câu gốc, để người dùng đối chiếu và quay lại sửa. */
  sourceText?: string;
  onClose: () => void;
  onDone: (message: string) => void;
  onEditText?: () => void;
}

const TITLE = { preview: "Xem lại trước khi lưu", add: "Thêm giao dịch", edit: "Sửa giao dịch" };
const OFFLINE = "Mất kết nối. Dữ liệu vẫn còn đây, hãy thử lại.";

export function ReviewSheet({ initial, mode, sourceText, onClose, onDone, onEditText }: ReviewSheetProps) {
  const [drafts, setDrafts] = useState(initial);
  const [showErrors, setShowErrors] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState<"discard" | "delete" | null>(null);
  const [busy, startTransition] = useTransition();

  const dirty = mode === "preview" ? drafts.length > 0 : drafts !== initial;
  const total = drafts.reduce((sum, d) => sum + (d.type === "income" ? 1 : -1) * (d.amount ?? 0), 0);

  const requestClose = () => {
    if (busy) return;
    if (dirty) setConfirming("discard"); // chỉ nút "Bỏ" mới thật sự bỏ dữ liệu
    else onClose();
  };

  const run = (action: () => Promise<ActionResult>, message: string) =>
    startTransition(async () => {
      setError(null);
      const result = await action().catch((): ActionResult => ({ ok: false, error: OFFLINE }));
      if (result.ok) onDone(message);
      else {
        setConfirming(null);
        setError(result.error);
      }
    });

  const save = () => {
    const missing = drafts.find((d) => d.amount === null);
    if (missing) {
      setShowErrors(true);
      document.querySelector<HTMLInputElement>(`[data-draft="${missing.id}"] input`)?.focus();
      return;
    }
    run(
      () => saveTransactions(drafts as Transaction[]),
      mode === "edit" ? "Đã cập nhật" : `Đã lưu ${drafts.length} giao dịch`,
    );
  };

  const footer =
    confirming === "discard" ? (
      <ConfirmBar
        question={mode === "edit" ? "Bỏ các thay đổi?" : `Bỏ ${drafts.length} giao dịch chưa lưu?`}
        confirmLabel="Bỏ" cancelLabel="Sửa tiếp"
        onConfirm={onClose} onCancel={() => setConfirming(null)}
      />
    ) : confirming === "delete" ? (
      <ConfirmBar
        question="Xóa hẳn giao dịch này?" confirmLabel="Xóa" cancelLabel="Giữ lại" busy={busy}
        onConfirm={() => run(() => deleteTransaction(initial[0]!.id), "Đã xóa")}
        onCancel={() => setConfirming(null)}
      />
    ) : (
      <div className="grid grid-cols-1 gap-3">
        {error && <ErrorNote>{error}</ErrorNote>}
        <div className="flex gap-3">
          {mode === "edit" && (
            <button type="button" className="btn-danger" onClick={() => setConfirming("delete")} disabled={busy}>
              <Trash2 size={18} aria-hidden /> Xóa
            </button>
          )}
          <button type="button" className="btn-primary h-14 flex-1" onClick={save} disabled={busy || drafts.length === 0}>
            {busy && <Spinner />}
            {mode === "edit" ? "Lưu thay đổi" : drafts.length > 1 ? `Lưu tất cả (${drafts.length})` : "Lưu"}
          </button>
        </div>
      </div>
    );

  return (
    <Sheet title={TITLE[mode]} onClose={requestClose} footer={footer}>
      <div className="grid grid-cols-1 gap-3">
        {sourceText && (
          <button type="button" onClick={onEditText} disabled={busy} className="flex items-start gap-2 rounded-xl px-1 py-1 text-left text-sm text-muted">
            <span className="flex-1">“{sourceText}”</span>
            <span className="flex shrink-0 items-center gap-1 text-accent-ink"><Pencil size={14} aria-hidden /> Sửa câu</span>
          </button>
        )}
        {drafts.map((draft, index) => (
          <DraftCard
            key={draft.id} draft={draft} index={index} showErrors={showErrors}
            autoFocus={mode === "add" && index === 0}
            onChange={(next) => setDrafts((list) => list.map((d) => (d.id === next.id ? next : d)))}
            onRemove={mode === "edit" || (mode === "add" && drafts.length === 1)
              ? undefined
              : () => setDrafts((list) => list.filter((d) => d.id !== draft.id))}
          />
        ))}
        {mode !== "edit" && (
          <button type="button" className="btn text-accent-ink" onClick={() => setDrafts((list) => [...list, blankDraft()])}>
            <Plus size={18} aria-hidden /> Thêm khoản
          </button>
        )}
        {drafts.length > 1 && (
          <p className="flex justify-between px-1 text-sm">
            <span className="text-muted">Cộng lại</span>
            <span className="font-medium">{formatSigned(total)}</span>
          </p>
        )}
      </div>
    </Sheet>
  );
}
