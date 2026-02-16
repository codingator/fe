"use client";

import { useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth";
import { useUiStore } from "@/stores/ui";
import { TopBar } from "@/components/layout/TopBar";
import api from "@/lib/api";

export default function ProfileSettingsPage() {
  const router = useRouter();
  const { user, setUser, fetchUser } = useAuthStore();
  const showToast = useUiStore((s) => s.showToast);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [nickname, setNickname] = useState(user?.nickname || "");
  const [previewUrl, setPreviewUrl] = useState<string | null>(user?.profileUrl || null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const isNew = !user?.nickname;
  const isValid = nickname.trim().length >= 2 && nickname.trim().length <= 20;

  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    if (!isValid) return;
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("nickname", nickname.trim());
      if (selectedFile) {
        formData.append("profileImage", selectedFile);
      }

      await api.patch("/users/profile", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      await fetchUser();
      showToast("프로필이 저장되었습니다.", "success");

      if (isNew) {
        router.replace("/space/select");
      } else {
        router.back();
      }
    } catch {
      showToast("프로필 저장에 실패했습니다.", "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar
        title="프로필 설정"
        showBack={!isNew}
        rightContent={
          <button
            onClick={handleSave}
            disabled={!isValid || saving}
            className="text-sm font-semibold text-primary disabled:opacity-40"
          >
            {saving ? "저장 중..." : "저장"}
          </button>
        }
      />

      <div className="flex flex-col items-center gap-6 px-6 pt-8">
        {/* 프로필 이미지 */}
        <button
          onClick={() => fileInputRef.current?.click()}
          className="relative"
        >
          <div className="flex h-24 w-24 items-center justify-center overflow-hidden rounded-full bg-accent">
            {previewUrl ? (
              <img src={previewUrl} alt="프로필" className="h-full w-full object-cover" />
            ) : (
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
            )}
          </div>
          <div className="absolute bottom-0 right-0 flex h-7 w-7 items-center justify-center rounded-full bg-primary">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
              <circle cx="12" cy="13" r="4" />
            </svg>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageSelect}
            className="hidden"
          />
        </button>

        {/* 닉네임 입력 */}
        <div className="w-full max-w-sm">
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            닉네임
          </label>
          <input
            type="text"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="2~20자 닉네임을 입력해주세요"
            maxLength={20}
            className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
          <p className="mt-1.5 text-xs text-muted">
            {nickname.length}/20
          </p>
        </div>

        {/* 이메일 (읽기전용) */}
        {user?.email && (
          <div className="w-full max-w-sm">
            <label className="mb-1.5 block text-sm font-medium text-foreground">
              이메일
            </label>
            <p className="rounded-xl bg-accent px-4 py-3 text-sm text-muted">
              {user.email}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
