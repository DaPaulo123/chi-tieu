"use server";

import type { AuthError } from "@supabase/supabase-js";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";

export interface AuthState {
  error?: string;
  message?: string;
  email?: string;
}

const emailSchema = z.email();

function explain(error: AuthError): string {
  switch (error.code) {
    case "invalid_credentials":
      return "Email hoặc mật khẩu chưa đúng.";
    case "email_not_confirmed":
      return "Email chưa được xác nhận. Hãy mở link trong hộp thư.";
    case "user_already_exists":
    case "email_exists":
      return "Email này đã có tài khoản. Hãy đăng nhập.";
    case "weak_password":
      return "Mật khẩu quá yếu. Hãy dùng mật khẩu dài hơn.";
    case "same_password":
      return "Mật khẩu mới phải khác mật khẩu cũ.";
    case "signup_disabled":
      return "App đã tắt đăng ký tài khoản mới.";
    case "over_email_send_rate_limit":
    case "over_request_rate_limit":
      return "Bạn thao tác quá nhanh. Chờ một lát rồi thử lại.";
    default:
      console.error("[auth]", error.code, error.message);
      return "Không kết nối được máy chủ đăng nhập. Hãy thử lại.";
  }
}

async function callbackUrl(next: string): Promise<string> {
  let origin = process.env.SITE_URL?.replace(/\/$/, "");
  if (!origin) {
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    origin = `${proto}://${host}`;
  }
  return `${origin}/auth/callback?next=${encodeURIComponent(next)}`;
}

export async function authenticate(_: AuthState, form: FormData): Promise<AuthState> {
  const mode = form.get("mode");
  const email = String(form.get("email") ?? "").trim();
  const password = String(form.get("password") ?? "");
  if (!emailSchema.safeParse(email).success) return { email, error: "Email chưa đúng định dạng." };

  const supabase = await createClient();

  if (mode === "forgot") {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: await callbackUrl("/reset-password"),
    });
    return error
      ? { email, error: explain(error) }
      : { email, message: "Nếu email có tài khoản, link đặt lại mật khẩu đã được gửi. Hãy mở link trên chính trình duyệt này." };
  }

  if (password.length < 8) return { email, error: "Mật khẩu cần ít nhất 8 ký tự." };

  if (mode === "signup") {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { emailRedirectTo: await callbackUrl("/") },
    });
    if (error) return { email, error: explain(error) };
    // Supabase che việc email đã tồn tại bằng một user không có identity.
    if (data.user?.identities?.length === 0) return { email, error: "Email này đã có tài khoản. Hãy đăng nhập." };
    if (!data.session) return { email, message: "Đã gửi link xác nhận. Hãy mở email để hoàn tất." };
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { email, error: explain(error) };
  }
  redirect("/");
}

export async function updatePassword(_: AuthState, form: FormData): Promise<AuthState> {
  const password = String(form.get("password") ?? "");
  if (password.length < 8) return { error: "Mật khẩu cần ít nhất 8 ký tự." };
  const supabase = await createClient();
  const { error } = await supabase.auth.updateUser({ password });
  if (error) return { error: explain(error) };
  redirect("/");
}

export async function signOut(): Promise<void> {
  const supabase = await createClient();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/login");
}
