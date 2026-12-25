"use client";

import { ChartPie, List, Mic, Plus, Settings, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEntry } from "./EntryProvider";

const itemClass =
  "flex h-14 flex-col items-center justify-center gap-0.5 rounded-xl text-xs text-muted aria-[current=page]:font-medium aria-[current=page]:text-accent-ink";

function NavLink({ href, icon: Icon, label }: { href: string; icon: LucideIcon; label: string }) {
  const active = usePathname() === href;
  return (
    <Link href={href} aria-current={active ? "page" : undefined} className={itemClass}>
      <Icon size={22} aria-hidden /> {label}
    </Link>
  );
}

export function BottomNav() {
  const { openVoice, openManual } = useEntry();
  return (
    <nav
      aria-label="Điều hướng chính"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:inset-x-auto md:bottom-6 md:left-1/2 md:w-md md:-translate-x-1/2 md:rounded-3xl md:border"
    >
      <div className="mx-auto grid max-w-lg grid-cols-5 items-center px-1 py-1">
        <NavLink href="/" icon={ChartPie} label="Tổng quan" />
        <NavLink href="/history" icon={List} label="Lịch sử" />
        <button
          type="button" onClick={openVoice} aria-label="Nhập bằng giọng nói"
          className="-mt-8 grid size-17 place-items-center justify-self-center rounded-full border-4 border-plane bg-accent text-white transition active:scale-95"
        >
          <Mic size={30} />
        </button>
        <button type="button" onClick={openManual} className={itemClass}>
          <Plus size={22} aria-hidden /> Thêm tay
        </button>
        <NavLink href="/settings" icon={Settings} label="Cài đặt" />
      </div>
    </nav>
  );
}
