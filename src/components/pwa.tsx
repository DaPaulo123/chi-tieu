"use client";

import { Download, Share, SquarePlus } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";

interface InstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

// Trình duyệt bắn sự kiện này sớm, trước khi mở trang Cài đặt, nên cần giữ lại.
let installEvent: InstallPromptEvent | null = null;
const listeners = new Set<() => void>();
const setInstallEvent = (event: InstallPromptEvent | null) => {
  installEvent = event;
  listeners.forEach((notify) => notify());
};
const subscribe = (notify: () => void) => {
  listeners.add(notify);
  return () => void listeners.delete(notify);
};

/** Đăng ký service worker (chỉ ở bản build) và bắt sự kiện cài đặt. */
export function PwaSetup() {
  useEffect(() => {
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js").catch((e) => console.error("Service worker lỗi:", e));
    }
    const capture = (e: Event) => {
      e.preventDefault();
      setInstallEvent(e as InstallPromptEvent);
    };
    const clear = () => setInstallEvent(null);
    window.addEventListener("beforeinstallprompt", capture);
    window.addEventListener("appinstalled", clear);
    return () => {
      window.removeEventListener("beforeinstallprompt", capture);
      window.removeEventListener("appinstalled", clear);
    };
  }, []);
  return null;
}

export function isIOS(): boolean {
  return /iPad|iPhone|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
}

export function InstallGuide() {
  const event = useSyncExternalStore(subscribe, () => installEvent, () => null);
  const platform = useSyncExternalStore(
    () => () => {},
    () => (matchMedia("(display-mode: standalone)").matches ? "installed" : isIOS() ? "ios" : "other"),
    () => "other",
  );

  if (platform === "installed") return <p className="text-muted">App đã được cài trên máy này.</p>;
  if (event) {
    return (
      <button type="button" className="btn-soft w-full" onClick={() => event.prompt().then(() => setInstallEvent(null))}>
        <Download size={18} aria-hidden /> Thêm vào màn hình chính
      </button>
    );
  }
  if (platform === "ios") {
    return (
      <p className="text-muted">
        Trong Safari, bấm <Share size={16} className="inline align-text-bottom" aria-label="Chia sẻ" /> Chia sẻ, rồi chọn{" "}
        <SquarePlus size={16} className="inline align-text-bottom" aria-hidden /> <b className="font-medium text-ink">Thêm vào MH chính</b>.
      </p>
    );
  }
  return (
    <p className="text-muted">
      Mở menu của trình duyệt rồi chọn <b className="font-medium text-ink">Thêm vào màn hình chính</b> hoặc{" "}
      <b className="font-medium text-ink">Cài đặt ứng dụng</b>.
    </p>
  );
}
