"use client";

import { useEffect, useRef, useCallback } from "react";
import { useFeedStore } from "@/stores/feed";
import { useSpaceStore } from "@/stores/space";
import { FeedCard } from "./FeedCard";
import { EmptyState } from "@/components/common/EmptyState";
import { FeedListSkeleton } from "@/components/common/SkeletonLoader";

export function FeedList() {
  const feeds = useFeedStore((s) => s.feeds);
  const hasNext = useFeedStore((s) => s.hasNext);
  const isLoading = useFeedStore((s) => s.isLoading);
  const loadMore = useFeedStore((s) => s.loadMore);
  const viewMode = useFeedStore((s) => s.viewMode);
  const currentSpaceId = useSpaceStore((s) => s.currentSpaceId);

  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0]?.isIntersecting && hasNext && !isLoading && currentSpaceId) {
        loadMore(currentSpaceId);
      }
    },
    [hasNext, isLoading, currentSpaceId, loadMore]
  );

  useEffect(() => {
    observerRef.current?.disconnect();
    observerRef.current = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [handleIntersect]);

  if (isLoading && feeds.length === 0) {
    return <FeedListSkeleton />;
  }

  if (!isLoading && feeds.length === 0) {
    return (
      <EmptyState
        icon="📝"
        message="아직 게시글이 없어요"
        description="첫 번째 글을 작성해보세요!"
      />
    );
  }

  return (
    <div className={viewMode === "card" ? "space-y-4 px-4" : "divide-y divide-border"}>
      {feeds.map((feed) => (
        <FeedCard key={feed.id} feed={feed} viewMode={viewMode} />
      ))}

      {/* Infinite scroll sentinel */}
      <div ref={sentinelRef} className="h-1" />

      {isLoading && (
        <div className="flex justify-center py-4">
          <div className="h-6 w-6 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      )}
    </div>
  );
}
