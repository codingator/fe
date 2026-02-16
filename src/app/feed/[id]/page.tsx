"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { CommentList } from "@/components/feed/CommentList";
import { FullScreenMedia } from "@/components/common/FullScreenMedia";
import { DdayBadge } from "@/components/feed/DdayBadge";
import { LikeButton } from "@/components/feed/LikeButton";
import { BottomSheet } from "@/components/common/BottomSheet";
import { useUiStore } from "@/stores/ui";
import { useFeedStore } from "@/stores/feed";
import { getFeed, deleteFeed, togglePin } from "@/lib/api/feeds";
import api from "@/lib/api";
import type { Feed, Comment } from "@/types";

export default function FeedDetailPage() {
  const params = useParams();
  const router = useRouter();
  const feedId = Number(params.id);
  const showToast = useUiStore((s) => s.showToast);
  const removeFeed = useFeedStore((s) => s.removeFeed);
  const updateFeed = useFeedStore((s) => s.updateFeed);

  const [feed, setFeed] = useState<Feed | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [mediaIndex, setMediaIndex] = useState<number | null>(null);
  const [showMenu, setShowMenu] = useState(false);

  const meta = feed?.metadata ? (() => {
    try { return JSON.parse(feed.metadata) as Record<string, unknown>; } catch { return null; }
  })() : null;

  const loadFeed = useCallback(async () => {
    try {
      const data = await getFeed(feedId);
      setFeed(data);
    } catch {
      showToast("피드를 불러올 수 없습니다.", "error");
      router.back();
    } finally {
      setLoading(false);
    }
  }, [feedId, showToast, router]);

  const loadComments = useCallback(async () => {
    try {
      const data = (await api.get(`/feeds/${feedId}/comments`)) as unknown as Comment[];
      setComments(data);
    } catch {
      /* ignore */
    }
  }, [feedId]);

  useEffect(() => {
    loadFeed();
    loadComments();
  }, [loadFeed, loadComments]);

  const handleDelete = async () => {
    setShowMenu(false);
    try {
      await deleteFeed(feedId);
      removeFeed(feedId);
      showToast("삭제되었습니다.", "success");
      router.back();
    } catch {
      showToast("삭제에 실패했습니다.", "error");
    }
  };

  const handleTogglePin = async () => {
    setShowMenu(false);
    try {
      const result = await togglePin(feedId);
      setFeed((prev) => prev ? { ...prev, isPinned: result.isPinned } : prev);
      updateFeed(feedId, { isPinned: result.isPinned });
      showToast(result.isPinned ? "고정되었습니다." : "고정 해제되었습니다.", "success");
    } catch {
      showToast("처리에 실패했습니다.", "error");
    }
  };

  if (loading || !feed) {
    return (
      <div className="min-h-dvh bg-background">
        <TopBar title="" showBack />
        <div className="flex items-center justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      </div>
    );
  }

  const checklist = (meta?.checklist as Array<{ text: string; checked: boolean }>) || null;
  const schedule = meta?.schedule as { title: string; startAt: string; endAt: string } | null;

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar
        title=""
        showBack
        rightContent={
          <button onClick={() => setShowMenu(true)} className="p-1.5 text-muted">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="5" r="1" />
              <circle cx="12" cy="12" r="1" />
              <circle cx="12" cy="19" r="1" />
            </svg>
          </button>
        }
      />

      <div className="px-4 pt-4">
        {/* Writer info */}
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-foreground">
            {feed.writer.profileUrl ? (
              <img src={feed.writer.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
            ) : (
              feed.writer.nickname.charAt(0)
            )}
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">{feed.writer.nickname}</p>
            <p className="text-xs text-muted">
              {new Date(feed.createdAt).toLocaleDateString("ko-KR", {
                year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit",
              })}
            </p>
          </div>
          {feed.isPinned && (
            <span className="ml-auto rounded-md bg-primary/10 px-2 py-0.5 text-xs font-semibold text-primary">
              고정
            </span>
          )}
        </div>

        {/* Title */}
        {feed.title && (
          <h1 className="mt-4 text-lg font-bold text-foreground">{feed.title}</h1>
        )}

        {/* Content */}
        {feed.content && (
          <p className="mt-3 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
            {feed.content}
          </p>
        )}

        {/* Images */}
        {feed.images.length > 0 && (
          <div className="mt-4 flex gap-2 overflow-x-auto pb-2">
            {feed.images.map((img, i) => (
              <button
                key={i}
                onClick={() => setMediaIndex(i)}
                className="shrink-0"
              >
                <img
                  src={img.thumbnailUrl || img.url}
                  alt=""
                  className="h-48 w-48 rounded-xl object-cover"
                />
              </button>
            ))}
          </div>
        )}

        {/* Checklist */}
        {checklist && (
          <div className="mt-4 space-y-2">
            {checklist.map((item, i) => (
              <div key={i} className="flex items-center gap-2">
                <div
                  className={`flex h-5 w-5 shrink-0 items-center justify-center rounded border ${
                    item.checked ? "border-primary bg-primary text-white" : "border-border"
                  }`}
                >
                  {item.checked && (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  )}
                </div>
                <span className={`text-sm ${item.checked ? "text-muted line-through" : "text-foreground"}`}>
                  {item.text}
                </span>
              </div>
            ))}
          </div>
        )}

        {/* Connected schedule */}
        {schedule && (
          <div className="mt-4 flex items-center gap-3 rounded-xl bg-accent px-4 py-3">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span className="flex-1 text-sm text-foreground">{schedule.title}</span>
            <DdayBadge targetDate={schedule.startAt} />
          </div>
        )}

        {/* Like & Comment count */}
        <div className="mt-4 flex items-center gap-4 border-t border-border pt-3">
          <LikeButton feedId={feed.id} liked={false} likeCount={feed.likeCount} />
          <span className="text-sm text-muted">댓글 {feed.commentCount}</span>
        </div>
      </div>

      {/* Comments */}
      <div className="mt-4">
        <CommentList feedId={feedId} comments={comments} onRefresh={loadComments} />
      </div>

      {/* Fullscreen media viewer */}
      {mediaIndex !== null && (
        <FullScreenMedia
          images={feed.images}
          currentIndex={mediaIndex}
          onClose={() => setMediaIndex(null)}
          onChangeIndex={setMediaIndex}
        />
      )}

      {/* Menu BottomSheet */}
      <BottomSheet isOpen={showMenu} onClose={() => setShowMenu(false)} title="메뉴">
        <div className="space-y-1 px-4 pb-4">
          <button
            onClick={() => { setShowMenu(false); router.push(`/editor?feedId=${feedId}`); }}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-foreground hover:bg-accent"
          >
            수정하기
          </button>
          <button
            onClick={handleTogglePin}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-foreground hover:bg-accent"
          >
            {feed.isPinned ? "고정 해제" : "고정하기"}
          </button>
          <button
            onClick={handleDelete}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm text-error hover:bg-accent"
          >
            삭제하기
          </button>
        </div>
      </BottomSheet>
    </div>
  );
}
