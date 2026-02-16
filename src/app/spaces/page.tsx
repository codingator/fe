"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { BottomSheet } from "@/components/common/BottomSheet";
import { useSpaceStore } from "@/stores/space";
import { useUiStore } from "@/stores/ui";
import type { Space } from "@/types";

export default function SpacesPage() {
  const router = useRouter();
  const spaces = useSpaceStore((s) => s.spaces);
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);
  const setDefaultSpace = useSpaceStore((s) => s.setDefaultSpace);
  const showToast = useUiStore((s) => s.showToast);

  const [longPressSpace, setLongPressSpace] = useState<Space | null>(null);
  const [pressTimer, setPressTimer] = useState<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    fetchSpaces();
  }, [fetchSpaces]);

  const handlePointerDown = (space: Space) => {
    const timer = setTimeout(() => setLongPressSpace(space), 500);
    setPressTimer(timer);
  };

  const handlePointerUp = () => {
    if (pressTimer) clearTimeout(pressTimer);
    setPressTimer(null);
  };

  const handleSetDefault = async () => {
    if (!longPressSpace) return;
    try {
      await setDefaultSpace(longPressSpace.id);
      showToast("기본 다락으로 설정되었습니다.", "success");
    } catch {
      showToast("설정에 실패했습니다.", "error");
    }
    setLongPressSpace(null);
  };

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar
        title="내 다락"
        rightContent={
          <button
            onClick={() => router.push("/space/select")}
            className="p-1.5 text-muted"
            aria-label="다락 추가"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </button>
        }
      />

      <div className="space-y-3 px-4 pt-4">
        {spaces.map((space) => (
          <button
            key={space.id}
            onClick={() => router.push(`/space/${space.id}/settings`)}
            onPointerDown={() => handlePointerDown(space)}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            className="flex w-full items-center gap-3 rounded-2xl border border-border bg-card p-4 text-left transition-colors hover:bg-accent"
          >
            <div
              className="flex h-12 w-12 items-center justify-center rounded-xl text-lg font-bold text-white"
              style={{ backgroundColor: space.themeColor }}
            >
              {space.name.charAt(0)}
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-foreground">{space.name}</p>
              <p className="text-xs text-muted">멤버 {space.memberCount}명</p>
            </div>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        ))}
      </div>

      <BottomNav />

      {/* Long press menu */}
      <BottomSheet
        isOpen={!!longPressSpace}
        onClose={() => setLongPressSpace(null)}
        title={longPressSpace?.name}
      >
        <div className="space-y-1 px-4 pb-4">
          <button
            onClick={handleSetDefault}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-foreground hover:bg-accent"
          >
            기본 다락으로 설정
          </button>
          <button
            onClick={() => {
              if (longPressSpace) router.push(`/space/${longPressSpace.id}/settings`);
              setLongPressSpace(null);
            }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-foreground hover:bg-accent"
          >
            설정
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
