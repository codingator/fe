"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import api from "@/lib/api";
import type { Notice } from "@/types";

export default function NoticeDetailPage() {
  const params = useParams();
  const noticeId = Number(params.id);
  const [notice, setNotice] = useState<Notice | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = (await api.get(`/notices/${noticeId}`)) as unknown as Notice;
        setNotice(data);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, [noticeId]);

  if (loading || !notice) {
    return (
      <div className="min-h-dvh bg-background">
        <TopBar title="공지사항" showBack />
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="공지사항" showBack />

      <div className="px-4 pt-6">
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
        </div>
        <h1 className="mt-2 text-lg font-bold text-foreground">{notice.title}</h1>
        <p className="mt-1 text-xs text-muted">
          {new Date(notice.createdAt).toLocaleDateString("ko-KR", {
            year: "numeric",
            month: "long",
            day: "numeric",
          })}
        </p>

        <div className="mt-6 whitespace-pre-wrap text-sm leading-relaxed text-foreground">
          {notice.content}
        </div>
      </div>
    </div>
  );
}
