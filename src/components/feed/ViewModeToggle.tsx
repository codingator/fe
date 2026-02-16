"use client";

import { useFeedStore } from "@/stores/feed";
import type { FeedViewMode } from "@/types";

export function ViewModeToggle() {
  const viewMode = useFeedStore((s) => s.viewMode);
  const setViewMode = useFeedStore((s) => s.setViewMode);

  const toggle = () => {
    setViewMode(viewMode === "card" ? "simple" : "card");
  };

  return (
    <button onClick={toggle} className="p-1.5 text-muted" aria-label="뷰 모드 전환">
      {viewMode === "card" ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1" />
          <rect x="14" y="3" width="7" height="7" rx="1" />
          <rect x="3" y="14" width="7" height="7" rx="1" />
          <rect x="14" y="14" width="7" height="7" rx="1" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="3" y1="6" x2="21" y2="6" />
          <line x1="3" y1="12" x2="21" y2="12" />
          <line x1="3" y1="18" x2="21" y2="18" />
        </svg>
      )}
    </button>
  );
}
