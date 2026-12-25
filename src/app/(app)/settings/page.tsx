import { LogOut } from "lucide-react";
import { BudgetEditor } from "@/components/dashboard/BudgetEditor";
import { InstallGuide } from "@/components/pwa";
import { signOut } from "@/lib/actions/auth";
import { getBudget } from "@/lib/data";
import { monthOf, todayVN } from "@/lib/date";
import { formatVND } from "@/lib/money";
import { getUser } from "@/lib/supabase/server";

export const metadata = { title: "Cài đặt · Chi Tiêu" };

export default async function SettingsPage() {
  const month = monthOf(todayVN());
  const [user, budget] = await Promise.all([getUser(), getBudget(month)]);
  return (
    <div className="mx-auto grid max-w-lg grid-cols-1 gap-3">
      <h1 className="py-2 text-center text-lg font-semibold">Cài đặt</h1>
      <section className="card grid grid-cols-1 gap-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-semibold">Hạn mức chi tiêu tháng</h2>
            <p className="text-muted">{budget ? formatVND(budget) : "Chưa đặt"}</p>
          </div>
          {budget && <BudgetEditor month={month} budget={budget} />}
        </div>
        {!budget && <BudgetEditor month={month} budget={null} />}
      </section>
      <section className="card grid gap-2">
        <h2 className="font-semibold">Cài app lên điện thoại</h2>
        <InstallGuide />
      </section>
      <section className="card grid grid-cols-1 gap-3">
        <div className="min-w-0">
          <h2 className="font-semibold">Tài khoản</h2>
          <p className="truncate text-muted">{user?.email}</p>
        </div>
        <form action={signOut}>
          <button className="btn-soft w-full"><LogOut size={18} aria-hidden /> Đăng xuất</button>
        </form>
      </section>
      <p className="px-1 text-sm text-muted">
        Khi nhập bằng giọng nói, âm thanh do trình duyệt xử lý và câu chữ được gửi tới Google Gemini để tách giao dịch.
      </p>
    </div>
  );
}
