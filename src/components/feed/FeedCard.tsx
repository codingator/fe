"use client";

import Link from "next/link";
import type { Feed, FeedViewMode } from "@/types";
import { LikeButton } from "./LikeButton";
import { DdayBadge } from "./DdayBadge";

interface FeedCardProps {
  feed: Feed;
  viewMode: FeedViewMode;
}

function parseMetadata(metadata?: string) {
  if (!metadata) return null;
  try {
    return JSON.parse(metadata) as {
      type?: "photo" | "checklist" | "memo";
      checklist?: Array<{ text: string; checked: boolean }>;
      schedule?: { title: string; startAt: string; endAt: string };
    };
  } catch {
    return null;
  }
}

function ChecklistPreview({ items }: { items: Array<{ text: string; checked: boolean }> }) {
  const shown = items.slice(0, 4);
  const remaining = items.length - shown.length;

  return (
    <div className="space-y-1.5">
      {shown.map((item, i) => (
        <div key={i} className="flex items-center gap-2 text-sm">
          <div
            className={`flex h-4 w-4 shrink-0 items-center justify-center rounded border ${
              item.checked
                ? "border-primary bg-primary text-white"
                : "border-border"
            }`}
          >
            {item.checked && (
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            )}
          </div>
          <span className={item.checked ? "text-muted line-through" : "text-foreground"}>
            {item.text}
          </span>
        </div>
      ))}
      {remaining > 0 && (
        <p className="text-xs text-muted">+{remaining}개 더보기</p>
      )}
    </div>
  );
}

export function FeedCard({ feed, viewMode }: FeedCardProps) {
  const meta = parseMetadata(feed.metadata);
  const feedType = meta?.type || (feed.images.length > 0 ? "photo" : "memo");

  // Simple mode
  if (viewMode === "simple") {
    return (
      <Link href={`/feed/${feed.id}`} className="flex items-center gap-3 px-4 py-3">
        {feed.images[0] && (
          <img
            src={feed.images[0].thumbnailUrl || feed.images[0].url}
            alt=""
            className="h-12 w-12 shrink-0 rounded-lg object-cover"
          />
        )}
        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-foreground">
            {feed.title || feed.content?.slice(0, 40) || "제목 없음"}
          </p>
          <p className="mt-0.5 text-xs text-muted">
            {feed.writer.nickname} · {formatRelative(feed.createdAt)}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2 text-xs text-muted">
          {feed.commentCount > 0 && <span>💬 {feed.commentCount}</span>}
          {feed.likeCount > 0 && <span>❤️ {feed.likeCount}</span>}
        </div>
      </Link>
    );
  }

  // Card mode
  return (
    <Link href={`/feed/${feed.id}`} className="block rounded-2xl border border-border bg-card p-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-xs font-bold text-foreground">
          {feed.writer.profileUrl ? (
            <img src={feed.writer.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
          ) : (
            feed.writer.nickname.charAt(0)
          )}
        </div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-foreground">{feed.writer.nickname}</p>
          <p className="text-[11px] text-muted">{formatRelative(feed.createdAt)}</p>
        </div>
        {feed.isPinned && (
          <span className="rounded-md bg-primary/10 px-1.5 py-0.5 text-[11px] font-semibold text-primary">
            고정
          </span>
        )}
      </div>

      {/* Title */}
      {feed.title && (
        <h3 className="mt-3 text-[15px] font-semibold text-foreground">{feed.title}</h3>
      )}

      {/* Content by type */}
      {feedType === "photo" && feed.images.length > 0 && (
        <div className="mt-3 flex gap-1.5 overflow-hidden rounded-xl">
          {feed.images.slice(0, 3).map((img, i) => (
            <div key={i} className="relative aspect-square flex-1">
              <img
                src={img.thumbnailUrl || img.url}
                alt=""
                className="h-full w-full object-cover"
              />
              {i === 2 && feed.images.length > 3 && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 text-sm font-bold text-white">
                  +{feed.images.length - 3}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {feedType === "checklist" && meta?.checklist && (
        <div className="mt-3">
          <ChecklistPreview items={meta.checklist} />
        </div>
      )}

      {feedType === "memo" && feed.content && (
        <p className="mt-2 line-clamp-3 text-sm text-foreground/80">{feed.content}</p>
      )}

      {/* Schedule D-Day */}
      {meta?.schedule && (
        <div className="mt-3 flex items-center gap-2 rounded-lg bg-accent px-3 py-2">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-muted">
            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
            <line x1="16" y1="2" x2="16" y2="6" />
            <line x1="8" y1="2" x2="8" y2="6" />
            <line x1="3" y1="10" x2="21" y2="10" />
          </svg>
          <span className="flex-1 text-xs text-muted">{meta.schedule.title}</span>
          <DdayBadge targetDate={meta.schedule.startAt} />
        </div>
      )}

      {/* Footer */}
      <div className="mt-3 flex items-center justify-between border-t border-border pt-3">
        <div className="flex items-center gap-3">
          <LikeButton feedId={feed.id} liked={false} likeCount={feed.likeCount} />
          <span className="flex items-center gap-1 text-sm text-muted">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
            </svg>
            {feed.commentCount > 0 && feed.commentCount}
          </span>
        </div>
      </div>
    </Link>
  );
}

function formatRelative(dateStr: string): string {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = Math.floor((now - date) / 1000);

  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}일 전`;
  return new Date(dateStr).toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}
