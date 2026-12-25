"use client";

import { useActionState, useState } from "react";
import { ErrorNote, Spinner } from "@/components/ui/misc";
import { authenticate, updatePassword, type AuthState } from "@/lib/actions/auth";

type Mode = "signin" | "signup" | "forgot";

const SUBMIT_LABEL: Record<Mode, string> = {
  signin: "Đăng nhập",
  signup: "Tạo tài khoản",
  forgot: "Gửi link đặt lại mật khẩu",
};

export function AuthForm({ notice }: { notice?: string }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [state, action, pending] = useActionState<AuthState, FormData>(authenticate, {});

  return (
    <form action={action} className="grid gap-3">
      <input type="hidden" name="mode" value={mode} />
      {state.error ? (
        <ErrorNote>{state.error}</ErrorNote>
      ) : (
        (state.message ?? notice) && (
          <p role="status" className="rounded-xl bg-accent-soft p-3 text-sm">{state.message ?? notice}</p>
        )
      )}
      <label className="grid gap-1 text-sm text-muted">
        Email
        <input className="field" name="email" type="email" autoComplete="email" required defaultValue={state.email} key={state.email} />
      </label>
      {mode !== "forgot" && (
        <label className="grid gap-1 text-sm text-muted">
          Mật khẩu{mode === "signup" && " (ít nhất 8 ký tự)"}
          <input
            className="field" name="password" type="password" required minLength={8}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
          />
        </label>
      )}
      <button className="btn-primary mt-1" disabled={pending}>
        {pending && <Spinner />}
        {SUBMIT_LABEL[mode]}
      </button>
      <div className="flex justify-between text-sm">
        <button type="button" className="min-h-11 text-accent-ink" onClick={() => setMode(mode === "signin" ? "signup" : "signin")}>
          {mode === "signin" ? "Tạo tài khoản mới" : "Quay lại đăng nhập"}
        </button>
        {mode === "signin" && (
          <button type="button" className="min-h-11 text-accent-ink" onClick={() => setMode("forgot")}>
            Quên mật khẩu?
          </button>
        )}
      </div>
    </form>
  );
}

export function ResetForm() {
  const [state, action, pending] = useActionState<AuthState, FormData>(updatePassword, {});
  return (
    <form action={action} className="grid gap-3">
      {state.error && <ErrorNote>{state.error}</ErrorNote>}
      <label className="grid gap-1 text-sm text-muted">
        Mật khẩu mới (ít nhất 8 ký tự)
        <input className="field" name="password" type="password" autoComplete="new-password" required minLength={8} />
      </label>
      <button className="btn-primary mt-1" disabled={pending}>
        {pending && <Spinner />}
        Lưu mật khẩu mới
      </button>
    </form>
  );
}
