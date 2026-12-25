"use client";

import { Mic } from "lucide-react";
import { useEntry } from "./EntryProvider";

export function EmptyState({ children }: { children: React.ReactNode }) {
  const { openVoice } = useEntry();
  return (
    <section className="card grid justify-items-center gap-4 py-10 text-center">
      <p className="max-w-64 text-muted">{children}</p>
      <button type="button" className="btn-primary" onClick={openVoice}>
        <Mic size={18} aria-hidden /> Nói để ghi
      </button>
    </section>
  );
}
