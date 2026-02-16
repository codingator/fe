"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";
import type { Notice } from "@/types";

export default function AdminNoticesPage() {
  const showToast = useUiStore((s) => s.showToast);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);

  const loadNotices = async () => {
    try {
      const data = (await api.get("/admin/notices")) as unknown as { notices: Notice[] };
      setNotices(data.notices || []);
    } catch {
      /* ignore */
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotices();
  }, []);

  const handleTogglePin = async (notice: Notice) => {
    try {
      await api.patch(`/admin/notices/${notice.id}`, { isPinned: !notice.isPinned });
      showToast(notice.isPinned ? "고정 해제됨" : "고정됨", "success");
      loadNotices();
    } catch {
      showToast("처리에 실패했습니다.", "error");
    }
  };

  const handleToggleUrgent = async (notice: Notice) => {
    try {
      await api.patch(`/admin/notices/${notice.id}`, { isUrgent: !notice.isUrgent });
      showToast(notice.isUrgent ? "긴급 해제됨" : "긴급으로 설정됨", "success");
      loadNotices();
    } catch {
      showToast("처리에 실패했습니다.", "error");
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.delete(`/admin/notices/${id}`);
      showToast("삭제되었습니다.", "success");
      loadNotices();
    } catch {
      showToast("삭제에 실패했습니다.", "error");
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="공지 관리" showBack />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : (
        <div className="divide-y divide-border">
          {notices.map((notice) => (
            <div key={notice.id} className="px-4 py-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-1.5">
                    {notice.isPinned && (
                      <span className="rounded bg-primary/10 px-1 py-0.5 text-[10px] text-primary">고정</span>
                    )}
                    {notice.isUrgent && (
                      <span className="rounded bg-error/10 px-1 py-0.5 text-[10px] text-error">긴급</span>
                    )}
                    <span className="text-[10px] text-muted">{notice.category}</span>
                  </div>
                  <h3 className="mt-1 text-sm font-medium text-foreground">{notice.title}</h3>
                </div>
              </div>
              <div className="mt-2 flex gap-2">
                <button
                  onClick={() => handleTogglePin(notice)}
                  className="rounded-lg bg-accent px-2.5 py-1 text-xs text-foreground"
                >
                  {notice.isPinned ? "고정 해제" : "고정"}
                </button>
                <button
                  onClick={() => handleToggleUrgent(notice)}
                  className="rounded-lg bg-accent px-2.5 py-1 text-xs text-foreground"
                >
                  {notice.isUrgent ? "긴급 해제" : "긴급"}
                </button>
                <button
                  onClick={() => handleDelete(notice.id)}
                  className="rounded-lg bg-accent px-2.5 py-1 text-xs text-error"
                >
                  삭제
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
