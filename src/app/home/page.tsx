"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { WeeklyCalendar } from "@/components/calendar/WeeklyCalendar";
import { FeedList } from "@/components/feed/FeedList";
import { FeedCard } from "@/components/feed/FeedCard";
import { ViewModeToggle } from "@/components/feed/ViewModeToggle";
import { UrgentBanner } from "@/components/common/UrgentBanner";
import { BottomSheet } from "@/components/common/BottomSheet";
import { useFeedStore } from "@/stores/feed";
import { useSpaceStore } from "@/stores/space";
import type { Schedule } from "@/types";
import { getSchedules, getUrgentNotice } from "@/lib/api/feeds";

export default function HomePage() {
  const router = useRouter();
  const spaces = useSpaceStore((s) => s.spaces);
  const currentSpaceId = useSpaceStore((s) => s.currentSpaceId);
  const selectSpace = useSpaceStore((s) => s.selectSpace);
  const fetchSpaces = useSpaceStore((s) => s.fetchSpaces);

  const fetchFeeds = useFeedStore((s) => s.fetchFeeds);
  const pinnedFeeds = useFeedStore((s) => s.pinnedFeeds);
  const viewMode = useFeedStore((s) => s.viewMode);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [urgentNotice, setUrgentNotice] = useState<{ id: number; title: string } | null>(null);
  const [showSpaceSheet, setShowSpaceSheet] = useState(false);

  const currentSpace = spaces.find((s) => s.id === currentSpaceId);

  useEffect(() => {
    fetchSpaces();
  }, [fetchSpaces]);

  useEffect(() => {
    if (!currentSpaceId) return;
    let cancelled = false;

    fetchFeeds(currentSpaceId, true);

    const now = new Date();
    const weekStart = new Date(now);
    weekStart.setDate(now.getDate() - now.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    getSchedules(
      currentSpaceId,
      weekStart.toISOString().split("T")[0],
      weekEnd.toISOString().split("T")[0]
    ).then((data) => {
      if (!cancelled) setSchedules(data);
    }).catch(() => {});

    getUrgentNotice().then((notice) => {
      if (!cancelled) setUrgentNotice(notice);
    });

    return () => { cancelled = true; };
  }, [currentSpaceId, fetchFeeds]);

  const handleSpaceSelect = (spaceId: number) => {
    selectSpace(spaceId);
    setShowSpaceSheet(false);
  };

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar
        title={currentSpace?.name || (
          <Image
            src="/assets/branding/logo-horizontal.svg"
            alt="다락"
            width={107}
            height={32}
            className="object-contain"
            priority
          />
        )}
        onTitleClick={() => setShowSpaceSheet(true)}
        rightContent={
          <div className="flex items-center gap-1">
            <ViewModeToggle />
            <button
              onClick={() => router.push("/search")}
              className="p-1.5 text-muted"
              aria-label="검색"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="11" cy="11" r="8" />
                <line x1="21" y1="21" x2="16.65" y2="16.65" />
              </svg>
            </button>
            <button
              onClick={() => router.push("/home/calendar")}
              className="p-1.5 text-muted"
              aria-label="월간 캘린더"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </button>
          </div>
        }
      />

      {/* Urgent Banner */}
      {urgentNotice && (
        <div className="pt-2">
          <UrgentBanner noticeId={urgentNotice.id} title={urgentNotice.title} />
        </div>
      )}

      {/* Weekly Calendar */}
      <div className="mt-2">
        <WeeklyCalendar schedules={schedules} />
      </div>

      {/* Pinned Feeds */}
      {pinnedFeeds.length > 0 && (
        <div className="mt-4">
          <h3 className="px-4 pb-2 text-xs font-semibold uppercase tracking-wider text-muted">
            고정된 글
          </h3>
          <div className={viewMode === "card" ? "space-y-3 px-4" : "divide-y divide-border"}>
            {pinnedFeeds.map((feed) => (
              <FeedCard key={feed.id} feed={feed} viewMode={viewMode} />
            ))}
          </div>
        </div>
      )}

      {/* Feed List */}
      <div className="mt-4">
        <FeedList />
      </div>

      <BottomNav />

      {/* Space Selector Bottom Sheet */}
      <BottomSheet
        isOpen={showSpaceSheet}
        onClose={() => setShowSpaceSheet(false)}
        title="다락 전환"
      >
        <div className="space-y-1 px-4 pb-4">
          {spaces.map((space) => (
            <button
              key={space.id}
              onClick={() => handleSpaceSelect(space.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 transition-colors ${
                space.id === currentSpaceId ? "bg-primary/10" : "hover:bg-accent"
              }`}
            >
              <div
                className="flex h-10 w-10 items-center justify-center rounded-xl text-sm font-bold text-white"
                style={{ backgroundColor: space.themeColor }}
              >
                {space.name.charAt(0)}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-semibold text-foreground">{space.name}</p>
                <p className="text-xs text-muted">멤버 {space.memberCount}명</p>
              </div>
              {space.id === currentSpaceId && (
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              )}
            </button>
          ))}
        </div>
      </BottomSheet>
    </div>
  );
}
