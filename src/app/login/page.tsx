"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/stores/auth";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import { useState } from "react";

type Provider = "kakao" | "google" | "apple";

const PROVIDERS: { id: Provider; label: string; bg: string; text: string; icon: string }[] = [
  { id: "kakao", label: "카카오로 계속하기", bg: "bg-[#FEE500]", text: "text-[#191919]", icon: "💬" },
  { id: "google", label: "Google로 계속하기", bg: "bg-white border border-border", text: "text-black", icon: "G" },
  { id: "apple", label: "Apple로 계속하기", bg: "bg-black", text: "text-white", icon: "" },
];

export default function LoginPage() {
  const router = useRouter();
  const login = useAuthStore((s) => s.login);
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const showToast = useUiStore((s) => s.showToast);
  const [loading, setLoading] = useState<Provider | null>(null);

  const handleLogin = async (provider: Provider) => {
    setLoading(provider);
    try {
      // TODO: 실제 OAuth SDK에서 토큰을 받아야 함. 현재는 WebView bridge를 통한 토큰 수신 가정
      const oauthToken = await getOAuthToken(provider);
      const { isNewUser } = await login(provider, oauthToken);

      if (isNewUser) {
        router.replace("/settings/profile");
      } else {
        await fetchSpaces();
        const spaces = useSpaceStore.getState().spaces;
        router.replace(spaces.length > 0 ? "/home" : "/space/select");
      }
    } catch {
      showToast("로그인에 실패했습니다.", "error");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-between bg-background px-6 py-16">
      {/* 브랜드 영역 */}
      <div className="flex flex-1 flex-col items-center justify-center gap-3">
        <div className="relative h-48 w-40">
          <Image
            src="/assets/branding/logo-vertical.svg"
            alt="다락"
            fill
            className="object-contain"
            priority
          />
        </div>
        <p className="text-sm text-muted">소중한 관계를 위한 기억 저장소</p>
      </div>

      {/* 소셜 로그인 버튼 */}
      <div className="w-full min-w-[320px] max-w-sm space-y-3 pb-8">
        {PROVIDERS.map(({ id, label, bg, text, icon }) => (
          <button
            key={id}
            onClick={() => handleLogin(id)}
            disabled={loading !== null}
            className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-opacity ${bg} ${text} ${loading === id ? "opacity-60" : "hover:opacity-90"}`}
          >
            {loading === id ? (
              <div className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
            ) : (
              <span className="text-base">{icon}</span>
            )}
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}

/**
 * WebView bridge를 통해 네이티브에서 OAuth 토큰을 받는 함수.
 * 실제 구현은 네이티브 앱과 연동 시 교체 필요.
 */
async function getOAuthToken(provider: string): Promise<string> {
  // WebView bridge 호출 (네이티브 SDK → OAuth token 반환)
  if (typeof window !== "undefined" && (window as unknown as Record<string, unknown>).DarakBridge) {
    return new Promise((resolve, reject) => {
      const bridge = (window as unknown as Record<string, { requestOAuth: (p: string, cb: (t: string | null) => void) => void }>).DarakBridge;
      bridge.requestOAuth(provider, (token: string | null) => {
        if (token) resolve(token);
        else reject(new Error("OAuth cancelled"));
      });
    });
  }
  // 개발 환경 fallback: mock token
  return `dev_mock_token_${provider}_${Date.now()}`;
}
