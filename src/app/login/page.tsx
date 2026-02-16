"use client";

import { useRouter } from "next/navigation";
import Image from "next/image";
import { useAuthStore } from "@/stores/auth";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import { useState } from "react";

type Provider = "kakao" | "google" | "apple";

const PROVIDERS: { id: Provider; label: string; bg: string; text: string; icon: string }[] = [
  { id: "kakao", label: "카카오로 계속하기", bg: "bg-[#FEE500]", text: "text-[#191919]", icon: "/assets/icons/social/kakao-login-icon.svg" },
  { id: "google", label: "Google로 계속하기", bg: "bg-white border border-border", text: "text-black", icon: "/assets/icons/social/google-login-icon.svg" },
  // { id: "apple", label: "Apple로 계속하기", bg: "bg-black", text: "text-white", icon: "/assets/icons/social/apple-login-icon.svg" },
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
      const oauthToken = await getOAuthToken(provider);
      const { isNewUser } = await login(provider, oauthToken);

      if (isNewUser) {
        router.replace("/settings/profile");
      } else {
        await fetchSpaces();
        const spaces = useSpaceStore.getState().spaces;
        router.replace(spaces.length > 0 ? "/home" : "/space/select");
      }
    } catch (err) {
      console.error("Login error:", err);
      showToast("로그인에 실패했습니다.", "error");
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-12 bg-background px-6 py-16">
      {/* 브랜드 영역 */}
      <div className="flex flex-col items-center justify-center gap-3">
        <div className="relative h-48 w-40">
          <Image
            src="/assets/branding/logo-vertical.svg"
            alt="다락"
            fill
            className="object-contain"
            priority
          />
        </div>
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
              <Image
                src={icon}
                alt={id}
                width={id === "apple" ? 22 : 20}
                height={id === "apple" ? 22 : 20}
                className={id === "apple" ? "h-[22px] w-[22px] -mt-[2px]" : "h-5 w-5"}
              />
            )}
            {label}
          </button>
        ))}

        <div className="relative flex items-center py-2">
          <div className="flex-grow border-t border-border" />
          <span className="mx-3 text-xs text-muted">또는</span>
          <div className="flex-grow border-t border-border" />
        </div>

        <button
          onClick={() => router.push("/login/email")}
          className="flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3.5 text-sm font-semibold transition-opacity bg-gray-100 text-gray-700 hover:opacity-90"
        >
          이메일로 로그인
        </button>
      </div>
    </div>
  );
}


/**
 * WebView bridge를 통해 네이티브에서 OAuth 토큰을 받는 함수.
 * 실제 구현은 네이티브 앱과 연동 시 교체 필요.
 */
async function getOAuthToken(provider: string): Promise<string> {
  // 1. WebView Environment (Native Bridge)
  if (typeof window !== "undefined" && (window as unknown as Record<string, unknown>).DarakBridge) {
    return new Promise((resolve, reject) => {
      const bridge = (window as unknown as Record<string, { requestOAuth: (p: string, cb: (t: string | null) => void) => void }>).DarakBridge;
      bridge.requestOAuth(provider, (token: string | null) => {
        if (token) resolve(token);
        else reject(new Error("OAuth cancelled"));
      });
    });
  }

  // 2. Web (Browser) Environment — redirect 방식
  if (provider === "kakao") {
    const restApiKey = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY;
    const redirectUri = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI || `${window.location.origin}/login/callback/kakao`;
    window.location.href = `https://kauth.kakao.com/oauth/authorize?client_id=${restApiKey}&redirect_uri=${encodeURIComponent(redirectUri)}&response_type=code&scope=profile_nickname,profile_image,account_email`;
    return new Promise(() => {}); // 리다이렉트되므로 resolve 안 함
  } else if (provider === "google") {
    return loginWithGoogle();
  } else if (provider === "apple") {
    // Apple Login is postponed
    return `dev_mock_token_${provider}_${Date.now()}`;
  }

  // Fallback
  return `dev_mock_token_${provider}_${Date.now()}`;
}

function loginWithGoogle(): Promise<string> {
  return new Promise((resolve, reject) => {
    const google = (window as any).google;

    if (!google) {
      reject(new Error("Google SDK not loaded"));
      return;
    }

    const client = google.accounts.oauth2.initTokenClient({
      client_id: process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID,
      scope: 'email profile',
      callback: (response: any) => {
        if (response.access_token) {
          resolve(response.access_token);
        } else {
          reject(new Error("Google login failed"));
        }
      },
    });

    client.requestAccessToken();
  });
}
