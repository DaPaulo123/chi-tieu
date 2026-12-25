"use client";

import Link, { useLinkStatus } from "next/link";
import { Spinner } from "@/components/ui/misc";

function Label() {
  const { pending } = useLinkStatus();
  return <>{pending && <Spinner size={18} />} Xem thêm</>;
}

export function LoadMore({ href }: { href: string }) {
  return <Link href={href} replace scroll={false} prefetch={false} className="btn-soft"><Label /></Link>;
}
