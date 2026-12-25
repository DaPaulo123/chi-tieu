import { Mic } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="mx-auto grid min-h-dvh max-w-sm content-center gap-6 px-6 pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className="grid justify-items-center gap-3 text-center">
        <span className="grid size-14 place-items-center rounded-2xl bg-accent text-white">
          <Mic size={28} aria-hidden />
        </span>
        <div>
          <h1 className="text-2xl font-semibold">Chi Tiêu</h1>
          <p className="text-muted">Nói một câu, ghi xong thu chi</p>
        </div>
      </div>
      {children}
    </main>
  );
}
