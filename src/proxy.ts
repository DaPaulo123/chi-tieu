import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = ["/login", "/auth/callback"];

/** Làm mới phiên đăng nhập và chặn trang riêng tư. */
export async function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname;
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_ANON_KEY;

  if (!url || !key) {
    return path === "/setup" ? NextResponse.next() : NextResponse.redirect(new URL("/setup", request.url));
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(list, headers) {
        for (const { name, value } of list) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of list) response.cookies.set(name, value, options);
        for (const [name, value] of Object.entries(headers)) response.headers.set(name, value);
      },
    },
  });

  // Không chèn code giữa createServerClient và getClaims.
  const { data } = await supabase.auth.getClaims();

  const redirectTo = (target: string) => {
    const redirect = NextResponse.redirect(new URL(target, request.url));
    for (const cookie of response.cookies.getAll()) redirect.cookies.set(cookie);
    return redirect;
  };

  if (path === "/setup") return redirectTo("/");
  // Server action tự kiểm tra đăng nhập và trả lỗi, để màn đang nhập dở không bị mất.
  const isAction = request.headers.has("next-action");
  if (!data && !isAction && !PUBLIC_PATHS.includes(path)) {
    return path.startsWith("/api/")
      ? NextResponse.json({ error: "Phiên đăng nhập đã hết hạn. Hãy đăng nhập lại." }, { status: 401 })
      : redirectTo("/login");
  }
  if (data && path === "/login") return redirectTo("/");
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|icons/|manifest.json|sw.js|offline.html|favicon.ico).*)"],
};
