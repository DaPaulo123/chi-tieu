import Link from "next/link";

export default function NotFound() {
  return (
    <main className="grid min-h-dvh place-content-center gap-4 p-6 text-center">
      <h1 className="text-xl font-semibold">Không tìm thấy trang</h1>
      <Link href="/" className="btn-primary">Về trang chính</Link>
    </main>
  );
}
