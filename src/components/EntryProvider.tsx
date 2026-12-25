"use client";

import { CircleCheck } from "lucide-react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { blankDraft, newId } from "@/components/transactions/draft";
import { ReviewSheet } from "@/components/transactions/ReviewSheet";
import { VoiceSheet } from "@/components/voice/VoiceSheet";
import type { Draft, Transaction } from "@/lib/types";

type View =
  | { kind: "voice"; text: string }
  | { kind: "review"; mode: "preview" | "add" | "edit"; drafts: Draft[]; text?: string };

interface Entry {
  openVoice: () => void;
  openManual: () => void;
  openEdit: (transaction: Transaction) => void;
}

const EntryContext = createContext<Entry | null>(null);

export function useEntry(): Entry {
  const entry = useContext(EntryContext);
  if (!entry) throw new Error("useEntry phải nằm trong EntryProvider");
  return entry;
}

/** Giữ các màn nhập liệu, để mở được từ mọi trang. */
export function EntryProvider({ children }: { children: React.ReactNode }) {
  const [view, setView] = useState<View | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const entry = useMemo<Entry>(
    () => ({
      openVoice: () => setView({ kind: "voice", text: "" }),
      openManual: () => setView({ kind: "review", mode: "add", drafts: [blankDraft()] }),
      openEdit: (tx) => setView({ kind: "review", mode: "edit", drafts: [tx] }),
    }),
    [],
  );

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(timer);
  }, [toast]);

  const close = () => setView(null);

  return (
    <EntryContext value={entry}>
      {children}
      {view?.kind === "voice" && (
        <VoiceSheet
          initialText={view.text}
          onClose={close}
          onParsed={(items, text) =>
            setView({ kind: "review", mode: "preview", text, drafts: items.map((item) => ({ ...item, id: newId() })) })
          }
          onManual={(text) => setView({ kind: "review", mode: "add", drafts: [blankDraft(text)] })}
        />
      )}
      {view?.kind === "review" && (
        <ReviewSheet
          initial={view.drafts}
          mode={view.mode}
          sourceText={view.text}
          onClose={close}
          onDone={(message) => {
            close();
            setToast(message);
          }}
          onEditText={() => setView({ kind: "voice", text: view.text ?? "" })}
        />
      )}
      <div role="status" className="pointer-events-none fixed inset-x-0 top-[max(1rem,env(safe-area-inset-top))] z-30 flex justify-center px-4">
        {toast && (
          <p className="flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-sm font-medium text-plane shadow-lg">
            <CircleCheck size={18} aria-hidden /> {toast}
          </p>
        )}
      </div>
    </EntryContext>
  );
}
