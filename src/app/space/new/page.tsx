"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { ColorPicker } from "@/components/common/ColorPicker";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";

interface CreateSpaceResponse {
  id: number;
  inviteCode: string;
}

export default function SpaceNewPage() {
  const router = useRouter();
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const showToast = useUiStore((s) => s.showToast);

  const [name, setName] = useState("");
  const [themeColor, setThemeColor] = useState("#FF8A80");
  const [loading, setLoading] = useState(false);
  const [inviteCode, setInviteCode] = useState<string | null>(null);

  const isValid = name.trim().length >= 1;

  const handleCreate = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      const result = (await api.post("/spaces", {
        name: name.trim(),
        themeColor,
      })) as unknown as CreateSpaceResponse;

      await fetchSpaces();
      setInviteCode(result.inviteCode);
    } catch {
      showToast("다락 생성에 실패했습니다.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = async () => {
    if (!inviteCode) return;
    try {
      await navigator.clipboard.writeText(inviteCode);
      showToast("초대 코드가 복사되었어요!", "success");
    } catch {
      showToast("복사에 실패했습니다.", "error");
    }
  };

  // 초대 코드 표시 모달
  if (inviteCode) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
        <div className="w-full max-w-sm rounded-2xl bg-card p-8 text-center shadow-lg">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-success/10">
            <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-success">
              <polyline points="20 6 9 17 4 12" />
            </svg>
          </div>
          <h2 className="text-lg font-bold text-foreground">다락이 만들어졌어요!</h2>
          <p className="mt-1 text-sm text-muted">초대 코드를 공유해 멤버를 초대하세요</p>

          <div className="mt-6 rounded-xl bg-accent px-4 py-3">
            <p className="text-2xl font-bold tracking-widest text-foreground">{inviteCode}</p>
          </div>

          <div className="mt-6 space-y-2">
            <button
              onClick={handleCopyCode}
              className="w-full rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-primary-foreground"
            >
              코드 복사하기
            </button>
            <button
              onClick={() => router.replace("/home")}
              className="w-full rounded-xl px-4 py-3 text-sm font-medium text-muted"
            >
              홈으로 이동
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="새 다락 만들기" showBack />

      <div className="flex flex-col gap-8 px-6 pt-8">
        {/* 그룹 이름 */}
        <div>
          <label className="mb-1.5 block text-sm font-medium text-foreground">
            다락 이름
          </label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="예: 우리가족, 절친들"
            maxLength={30}
            className="w-full rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>

        {/* 테마 색상 */}
        <div>
          <label className="mb-3 block text-sm font-medium text-foreground">
            테마 색상
          </label>
          <ColorPicker value={themeColor} onChange={setThemeColor} />
        </div>

        {/* 미리보기 */}
        <div className="flex items-center gap-3 rounded-xl border border-border p-4">
          <div
            className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white"
            style={{ backgroundColor: themeColor }}
          >
            {name.trim().charAt(0) || "D"}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{name.trim() || "다락 이름"}</p>
            <p className="text-xs text-muted">멤버 1명</p>
          </div>
        </div>

        {/* 만들기 버튼 */}
        <button
          onClick={handleCreate}
          disabled={!isValid || loading}
          className="w-full rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          {loading ? "생성 중..." : "다락 만들기"}
        </button>
      </div>
    </div>
  );
}
