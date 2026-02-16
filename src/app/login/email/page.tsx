"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";

export default function EmailLoginPage() {
  const router = useRouter();
  const emailLogin = useAuthStore((s) => s.emailLogin);
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const showToast = useUiStore((s) => s.showToast);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setLoading(true);
    try {
      const { isNewUser } = await emailLogin(email, password);

      if (isNewUser) {
        router.replace("/settings/profile");
      } else {
        await fetchSpaces();
        const spaces = useSpaceStore.getState().spaces;
        router.replace(spaces.length > 0 ? "/home" : "/space/select");
      }
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error.code === "U001") {
        showToast("존재하지 않는 계정입니다.", "error");
      } else if (error.code === "A009") {
        showToast("비밀번호가 일치하지 않습니다.", "error");
      } else {
        showToast("로그인에 실패했습니다.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 py-16">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold text-foreground">이메일 로그인</h1>
        <p className="text-sm text-muted">이메일과 비밀번호를 입력해주세요</p>
      </div>

      <form onSubmit={handleLogin} className="w-full max-w-sm space-y-4">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-foreground mb-1">
            이메일
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="example@email.com"
            required
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
          />
        </div>

        <div>
          <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
            비밀번호
          </label>
          <input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="비밀번호 입력"
            required
            className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !email || !password}
          className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <div className="flex items-center justify-center gap-2">
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
              로그인 중...
            </div>
          ) : (
            "로그인"
          )}
        </button>
      </form>

      <div className="flex items-center gap-1 text-sm">
        <span className="text-muted">계정이 없으신가요?</span>
        <button
          onClick={() => router.push("/signup")}
          className="font-semibold text-primary"
        >
          회원가입
        </button>
      </div>
    </div>
  );
}
