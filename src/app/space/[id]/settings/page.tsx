"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { MemberCard } from "@/components/common/MemberCard";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";
import type { SpaceDetail } from "@/types";

export default function SpaceSettingsPage() {
  const params = useParams();
  const router = useRouter();
  const spaceId = Number(params.id);
  const showToast = useUiStore((s) => s.showToast);

  const [space, setSpace] = useState<SpaceDetail | null>(null);
  const [loading, setLoading] = useState(true);

  const loadSpace = useCallback(async () => {
    try {
      const data = (await api.get(`/spaces/${spaceId}`)) as unknown as SpaceDetail;
      setSpace(data);
    } catch {
      showToast("그룹 정보를 불러올 수 없습니다.", "error");
    } finally {
      setLoading(false);
    }
  }, [spaceId, showToast]);

  useEffect(() => {
    loadSpace();
  }, [loadSpace]);

  const handleCopyCode = async () => {
    if (!space) return;
    try {
      await navigator.clipboard.writeText(space.inviteCode);
      showToast("초대 코드가 복사되었습니다.", "success");
    } catch {
      showToast("복사에 실패했습니다.", "error");
    }
  };

  if (loading || !space) {
    return (
      <div className="min-h-dvh bg-background">
        <TopBar title="그룹 설정" showBack />
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="그룹 설정" showBack />

      <div className="px-4 pt-6">
        {/* Space info */}
        <div className="flex items-center gap-4">
          <div
            className="flex h-16 w-16 items-center justify-center rounded-2xl text-2xl font-bold text-white"
            style={{ backgroundColor: space.themeColor }}
          >
            {space.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-bold text-foreground">{space.name}</h2>
            <p className="text-sm text-muted">멤버 {space.memberCount}명</p>
          </div>
        </div>

        {/* Invite code */}
        <div className="mt-6 rounded-xl border border-border p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-muted">초대 코드</p>
              <p className="mt-1 text-lg font-bold tracking-widest text-foreground">
                {space.inviteCode}
              </p>
            </div>
            <button
              onClick={handleCopyCode}
              className="rounded-lg bg-primary px-3 py-1.5 text-xs font-semibold text-primary-foreground"
            >
              복사
            </button>
          </div>
        </div>

        {/* Members */}
        <div className="mt-6">
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            멤버 ({space.members.length})
          </h3>
          <div className="space-y-1">
            {space.members.map((member) => (
              <MemberCard
                key={member.id}
                member={member}
                onClick={() => router.push(`/space/${spaceId}/member/${member.id}`)}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
