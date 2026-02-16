"use client";

import { Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useAuthStore } from "@/stores/auth";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";

function KakaoCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const login = useAuthStore((s) => s.login);
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const showToast = useUiStore((s) => s.showToast);
  const processed = useRef(false);

  useEffect(() => {
    if (processed.current) return;
    processed.current = true;

    const code = searchParams.get("code");
    const error = searchParams.get("error");

    if (error || !code) {
      showToast("카카오 로그인이 취소되었습니다.", "error");
      router.replace("/login");
      return;
    }

    (async () => {
      try {
        const { isNewUser } = await login("kakao", code, "code");

        if (isNewUser) {
          router.replace("/settings/profile");
        } else {
          await fetchSpaces();
          const spaces = useSpaceStore.getState().spaces;
          router.replace(spaces.length > 0 ? "/home" : "/space/select");
        }
      } catch {
        showToast("카카오 로그인에 실패했습니다.", "error");
        router.replace("/login");
      }
    })();
  }, [searchParams, login, fetchSpaces, showToast, router]);

  return (
    <div className="flex min-h-dvh items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-3">
        <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
        <p className="text-sm text-muted">카카오 로그인 처리 중...</p>
      </div>
    </div>
  );
}

export default function KakaoCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-dvh items-center justify-center bg-background">
          <div className="flex flex-col items-center gap-3">
            <div className="h-8 w-8 animate-spin rounded-full border-3 border-primary border-t-transparent" />
            <p className="text-sm text-muted">로딩 중...</p>
          </div>
        </div>
      }
    >
      <KakaoCallbackHandler />
    </Suspense>
  );
}
