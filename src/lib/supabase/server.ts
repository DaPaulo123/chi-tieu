import "server-only";
import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { cache } from "react";
import { supabaseEnv } from "@/lib/env";

/** Tạo client mới cho mỗi request; không dùng chung giữa các request. */
export async function createClient() {
  // Đọc cookie trước để Next biết trang phụ thuộc request và không dựng sẵn lúc build.
  const store = await cookies();
  const env = supabaseEnv();
  if (!env) throw new Error("Thiếu SUPABASE_URL hoặc SUPABASE_ANON_KEY");
  return createServerClient(env.url, env.key, {
    cookies: {
      getAll: () => store.getAll(),
      setAll(list) {
        try {
          for (const { name, value, options } of list) store.set(name, value, options);
        } catch {
          // Server Component không ghi được cookie; proxy.ts đã lo việc làm mới phiên.
        }
      },
    },
  });
}

/** Người dùng hiện tại, đã xác thực chữ ký token. */
export const getUser = cache(async (): Promise<{ id: string; email: string } | null> => {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data ? { id: data.claims.sub, email: data.claims.email ?? "" } : null;
});
