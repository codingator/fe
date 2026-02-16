"use client";

import { useEffect } from "react";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { Toast } from "@/components/common/Toast";

export function AppShell({ children }: { children: React.ReactNode }) {
  const fetchUser = useAuthStore((s) => s.fetchUser);
  const theme = useUiStore((s) => s.theme);

  // 테마 초기화
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else if (theme === "light") {
      document.documentElement.setAttribute("data-theme", "light");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }
  }, [theme]);

  // 유저 정보 로드
  useEffect(() => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      fetchUser();
    }
  }, [fetchUser]);

  return (
    <>
      {children}
      <Toast />
    </>
  );
}
