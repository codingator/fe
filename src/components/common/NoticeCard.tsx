"use client";

import Link from "next/link";
import type { Notice } from "@/types";

interface NoticeCardProps {
  notice: Notice;
}

export function NoticeCard({ notice }: NoticeCardProps) {
  return (
    <Link
      href={`/notices/${notice.id}`}
      className="flex items-center gap-3 px-4 py-3.5"
    >
      <div className="flex-1">
        <div className="flex items-center gap-2">
          {notice.isPinned && (
            <span className="rounded bg-primary/10 px-1.5 py-0.5 text-[10px] font-semibold text-primary">
              고정
            </span>
          )}
          {notice.isUrgent && (
            <span className="rounded bg-error/10 px-1.5 py-0.5 text-[10px] font-semibold text-error">
              긴급
            </span>
          )}
          <h3 className="text-sm font-medium text-foreground">{notice.title}</h3>
        </div>
        <p className="mt-0.5 text-xs text-muted">
          {new Date(notice.createdAt).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "short",
            day: "numeric",
          })}
        </p>
      </div>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-muted">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </Link>
  );
}
