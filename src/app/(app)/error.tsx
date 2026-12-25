"use client";

import { WifiOff } from "lucide-react";
import { useRouter } from "next/navigation";
import { startTransition, useEffect } from "react";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const router = useRouter();
  useEffect(() => console.error(error), [error]);
  return (
    <section className="card mt-8 grid justify-items-center gap-4 py-10 text-center">
      <WifiOff className="text-muted" aria-hidden />
      <p className="max-w-72">Không tải được dữ liệu. Kiểm tra mạng rồi thử lại.</p>
      <button
        type="button" className="btn-primary"
        onClick={() => startTransition(() => { router.refresh(); reset(); })}
      >
        Thử lại
      </button>
    </section>
  );
}
