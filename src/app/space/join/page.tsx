"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { SplitInput } from "@/components/common/SplitInput";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";

export default function SpaceJoinPage() {
  const router = useRouter();
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const showToast = useUiStore((s) => s.showToast);
  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);

  const isValid = code.length === 6;

  const handleJoin = async () => {
    if (!isValid) return;
    setLoading(true);
    try {
      await api.post("/spaces/join", { inviteCode: code });
      await fetchSpaces();
      showToast("다락에 입장했어요!", "success");
      router.replace("/home");
    } catch (err: unknown) {
      const apiErr = err as { code?: string; message?: string };
      showToast(apiErr?.message || "올바르지 않은 초대 코드입니다.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="초대 코드 입력" showBack />

      <div className="flex flex-col items-center gap-8 px-6 pt-12">
        <div className="text-center">
          <h2 className="text-lg font-bold text-foreground">초대 코드를 입력해주세요</h2>
          <p className="mt-1 text-sm text-muted">그룹 관리자에게 받은 6자리 코드를 입력하세요</p>
        </div>

        <SplitInput length={6} value={code} onChange={setCode} />

        <button
          onClick={handleJoin}
          disabled={!isValid || loading}
          className="w-full max-w-sm rounded-xl bg-primary px-4 py-3.5 text-sm font-semibold text-primary-foreground transition-opacity disabled:opacity-40"
        >
          {loading ? "입장 중..." : "입장하기"}
        </button>
      </div>
    </div>
  );
}
