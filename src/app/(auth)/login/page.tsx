import { AuthForm } from "@/components/AuthForm";

export const metadata = { title: "Đăng nhập · Chi Tiêu" };

const NOTICES: Record<string, string> = {
  confirmed: "Nếu bạn vừa xác nhận email, hãy đăng nhập để tiếp tục.",
  "reset-failed": "Link đặt lại mật khẩu đã hết hạn hoặc được mở ở trình duyệt khác. Hãy gửi lại link.",
};

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  const { notice } = await searchParams;
  return <AuthForm notice={typeof notice === "string" ? NOTICES[notice] : undefined} />;
}
