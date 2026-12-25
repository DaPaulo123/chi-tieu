export const metadata = { title: "Cần cấu hình · Chi Tiêu" };

export default function SetupPage() {
  return (
    <main className="mx-auto grid min-h-dvh max-w-md content-center gap-3 p-6">
      <h1 className="text-xl font-semibold">App chưa kết nối Supabase</h1>
      <p className="text-muted">
        Tạo file <code className="text-ink">.env.local</code> từ{" "}
        <code className="text-ink">.env.example</code>, điền{" "}
        <code className="text-ink">SUPABASE_URL</code> và{" "}
        <code className="text-ink">SUPABASE_ANON_KEY</code>, rồi khởi động lại server. Các bước chi
        tiết nằm trong README.md.
      </p>
    </main>
  );
}
