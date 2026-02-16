"use client";

import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import type { ThemeMode } from "@/types";

const THEME_OPTIONS: { value: ThemeMode; label: string }[] = [
  { value: "light", label: "라이트" },
  { value: "dark", label: "다크" },
  { value: "system", label: "시스템" },
];

export default function SettingsPage() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const theme = useUiStore((s) => s.theme);
  const setTheme = useUiStore((s) => s.setTheme);
  const showToast = useUiStore((s) => s.showToast);

  const handleLogout = () => {
    logout();
    router.replace("/login");
  };

  const handleExport = async () => {
    showToast("데이터 내보내기를 준비 중입니다...", "info");
    // TODO: Implement export when backend is ready
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="설정" showBack />

      <div className="px-4 pt-4">
        {/* Profile section */}
        <button
          onClick={() => router.push("/settings/profile")}
          className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-accent text-lg font-bold text-foreground">
            {user?.profileUrl ? (
              <img src={user.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              user?.nickname?.charAt(0) || "U"
            )}
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-semibold text-foreground">{user?.nickname || "사용자"}</p>
            <p className="text-xs text-muted">{user?.email}</p>
          </div>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>

        {/* Menu items */}
        <div className="mt-6 space-y-1">
          <MenuItem
            label="구독 관리"
            description={user?.subscriptionTier === "PREMIUM" ? "Premium" : "Free"}
            onClick={() => router.push("/settings/subscription")}
          />
          <MenuItem
            label="데이터 세이프가드"
            description="내 데이터 내보내기"
            onClick={handleExport}
          />
          <MenuItem
            label="알림 설정"
            onClick={() => router.push("/notifications")}
          />
        </div>

        {/* Theme */}
        <div className="mt-6">
          <p className="mb-2 text-sm font-semibold text-foreground">테마</p>
          <div className="flex gap-2">
            {THEME_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => setTheme(opt.value)}
                className={`flex-1 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  theme === opt.value
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-foreground"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Danger zone */}
        <div className="mt-8 space-y-2">
          <button
            onClick={handleLogout}
            className="w-full rounded-xl bg-accent px-4 py-3 text-sm font-medium text-foreground"
          >
            로그아웃
          </button>
          <button className="w-full rounded-xl px-4 py-3 text-sm font-medium text-error">
            계정 탈퇴
          </button>
        </div>
      </div>
    </div>
  );
}

function MenuItem({
  label,
  description,
  onClick,
}: {
  label: string;
  description?: string;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center justify-between rounded-xl px-3 py-3.5 text-left transition-colors hover:bg-accent"
    >
      <span className="text-sm text-foreground">{label}</span>
      <div className="flex items-center gap-2">
        {description && <span className="text-xs text-muted">{description}</span>}
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </button>
  );
}
