"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";

type Step = "email" | "verify" | "info";

export default function SignupPage() {
  const router = useRouter();
  const emailSignup = useAuthStore((s) => s.emailSignup);
  const showToast = useUiStore((s) => s.showToast);

  const [step, setStep] = useState<Step>("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [nickname, setNickname] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSendCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      await api.post("/auth/email/send-code", { email });
      showToast("인증 코드가 발송되었습니다.", "success");
      setStep("verify");
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error.code === "A005") {
        showToast("이미 가입된 이메일입니다.", "error");
      } else {
        showToast("인증 코드 발송에 실패했습니다.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!code) return;

    setLoading(true);
    try {
      await api.post("/auth/email/verify", { email, code });
      showToast("이메일 인증이 완료되었습니다.", "success");
      setStep("info");
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      if (error.code === "A007") {
        showToast("인증 코드가 만료되었습니다. 다시 발송해주세요.", "error");
      } else {
        showToast("잘못된 인증 코드입니다.", "error");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password || !nickname) return;

    if (password !== passwordConfirm) {
      showToast("비밀번호가 일치하지 않습니다.", "error");
      return;
    }

    if (password.length < 8) {
      showToast("비밀번호는 8자 이상이어야 합니다.", "error");
      return;
    }

    setLoading(true);
    try {
      await emailSignup(email, password, nickname);
      showToast("회원가입이 완료되었습니다!", "success");
      router.replace("/settings/profile");
    } catch {
      showToast("회원가입에 실패했습니다.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-8 bg-background px-6 py-16">
      <div className="flex flex-col items-center gap-2">
        <h1 className="text-2xl font-bold text-foreground">회원가입</h1>
        <p className="text-sm text-muted">
          {step === "email" && "이메일을 입력해주세요"}
          {step === "verify" && "이메일로 발송된 인증 코드를 입력해주세요"}
          {step === "info" && "비밀번호와 닉네임을 설정해주세요"}
        </p>
      </div>

      <div className="w-full max-w-sm">
        {/* Step indicator */}
        <div className="mb-6 flex items-center justify-center gap-2">
          {(["email", "verify", "info"] as Step[]).map((s, i) => (
            <div key={s} className="flex items-center gap-2">
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  step === s
                    ? "bg-primary text-white"
                    : i < (["email", "verify", "info"] as Step[]).indexOf(step)
                    ? "bg-primary/20 text-primary"
                    : "bg-gray-200 text-gray-400"
                }`}
              >
                {i + 1}
              </div>
              {i < 2 && <div className="h-px w-8 bg-border" />}
            </div>
          ))}
        </div>

        {step === "email" && (
          <form onSubmit={handleSendCode} className="space-y-4">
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
            <button
              type="submit"
              disabled={loading || !email}
              className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "발송 중..." : "인증 코드 발송"}
            </button>
          </form>
        )}

        {step === "verify" && (
          <form onSubmit={handleVerifyCode} className="space-y-4">
            <div>
              <label htmlFor="code" className="block text-sm font-medium text-foreground mb-1">
                인증 코드
              </label>
              <input
                id="code"
                type="text"
                inputMode="numeric"
                maxLength={6}
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                placeholder="6자리 숫자 입력"
                required
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary text-center tracking-[0.3em] text-lg"
              />
              <p className="mt-2 text-xs text-muted">{email}로 발송된 코드를 입력해주세요</p>
            </div>
            <button
              type="submit"
              disabled={loading || code.length !== 6}
              className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "확인 중..." : "인증 확인"}
            </button>
            <button
              type="button"
              onClick={() => {
                setCode("");
                setStep("email");
              }}
              className="w-full text-sm text-muted hover:text-foreground"
            >
              다른 이메일로 변경
            </button>
          </form>
        )}

        {step === "info" && (
          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
                비밀번호
              </label>
              <input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="8자 이상"
                required
                minLength={8}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="passwordConfirm" className="block text-sm font-medium text-foreground mb-1">
                비밀번호 확인
              </label>
              <input
                id="passwordConfirm"
                type="password"
                value={passwordConfirm}
                onChange={(e) => setPasswordConfirm(e.target.value)}
                placeholder="비밀번호 재입력"
                required
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </div>
            <div>
              <label htmlFor="nickname" className="block text-sm font-medium text-foreground mb-1">
                닉네임
              </label>
              <input
                id="nickname"
                type="text"
                value={nickname}
                onChange={(e) => setNickname(e.target.value)}
                placeholder="닉네임 입력"
                required
                maxLength={50}
                className="w-full rounded-xl border border-border bg-white px-4 py-3 text-sm outline-none focus:border-primary"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !password || !passwordConfirm || !nickname}
              className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? "가입 중..." : "가입 완료"}
            </button>
          </form>
        )}
      </div>

      <button
        onClick={() => router.push("/login")}
        className="text-sm text-muted hover:text-foreground"
      >
        로그인으로 돌아가기
      </button>
    </div>
  );
}
