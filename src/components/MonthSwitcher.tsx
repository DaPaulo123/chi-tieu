"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTransition } from "react";
import { addMonths, monthLabel } from "@/lib/date";
import { Spinner } from "./ui/misc";

/** Đổi tham số trên URL và giữ các bộ lọc còn lại. */
export function useQueryNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, startTransition] = useTransition();
  const go = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    next.delete("n"); // đổi bộ lọc thì quay về trang đầu
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    startTransition(() => router.replace(next.size ? `${pathname}?${next}` : pathname, { scroll: false }));
  };
  return { go, pending };
}

export function MonthSwitcher({ month, currentMonth }: { month: string; currentMonth: string }) {
  const { go, pending } = useQueryNav();
  const to = (m: string) => go({ m: m === currentMonth ? null : m });
  const arrow = "grid size-11 place-items-center rounded-full text-ink";
  return (
    <div className="flex items-center justify-between">
      <button type="button" className={arrow} aria-label="Tháng trước" onClick={() => to(addMonths(month, -1))}>
        <ChevronLeft size={22} />
      </button>
      <div className="flex items-center gap-2">
        <h1 className="text-lg font-semibold">{monthLabel(month)}</h1>
        {pending ? <Spinner size={16} /> : month !== currentMonth && (
          <button type="button" className="min-h-11 px-2 text-sm text-accent-ink" onClick={() => to(currentMonth)}>
            Tháng này
          </button>
        )}
      </div>
      <button type="button" className={arrow} aria-label="Tháng sau" onClick={() => to(addMonths(month, 1))}>
        <ChevronRight size={22} />
      </button>
    </div>
  );
}
