"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { NoticeCard } from "@/components/common/NoticeCard";
import { EmptyState } from "@/components/common/EmptyState";
import api from "@/lib/api";
import type { Notice, NoticeCategory } from "@/types";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBullhorn } from "@fortawesome/free-solid-svg-icons";

const TABS: { value: NoticeCategory | "ALL"; label: string }[] = [
  { value: "ALL", label: "전체" },
  { value: "NOTICE", label: "공지" },
  { value: "UPDATE", label: "업데이트" },
  { value: "EVENT", label: "이벤트" },
];

export default function NoticesPage() {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [category, setCategory] = useState<NoticeCategory | "ALL">("ALL");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const params = category === "ALL" ? {} : { category };
        const data = (await api.get("/notices", { params })) as unknown as { notices: Notice[] };
        setNotices(data.notices || []);
      } catch {
        setNotices([]);
      } finally {
        setLoading(false);
      }
    })();
  }, [category]);

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="공지사항" showBack />

      {/* Category tabs */}
      <div className="flex gap-1 border-b border-border px-4">
        {TABS.map((tab) => (
          <button
            key={tab.value}
            onClick={() => setCategory(tab.value)}
            className={`px-3 py-2.5 text-sm font-medium transition-colors ${
              category === tab.value
                ? "border-b-2 border-primary text-primary"
                : "text-muted"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : notices.length === 0 ? (
        <EmptyState
          icon={<FontAwesomeIcon icon={faBullhorn} className="text-4xl text-gray-300" />}
          message="공지사항이 없습니다"
        />
      ) : (
        <div className="divide-y divide-border">
          {notices.map((notice) => (
            <NoticeCard key={notice.id} notice={notice} />
          ))}
        </div>
      )}
    </div>
  );
}
