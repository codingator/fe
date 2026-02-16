"use client";

import Link from "next/link";

interface UrgentBannerProps {
  noticeId: number;
  title: string;
}

export function UrgentBanner({ noticeId, title }: UrgentBannerProps) {
  return (
    <Link
      href={`/notices/${noticeId}`}
      className="mx-4 flex items-center gap-2 rounded-xl bg-error/10 px-4 py-2.5"
    >
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-error">
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="8" x2="12" y2="12" />
        <line x1="12" y1="16" x2="12.01" y2="16" />
      </svg>
      <span className="flex-1 truncate text-sm font-medium text-error">{title}</span>
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="shrink-0 text-error/60">
        <polyline points="9 18 15 12 9 6" />
      </svg>
    </Link>
  );
}
