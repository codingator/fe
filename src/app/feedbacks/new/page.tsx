"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { TopBar } from "@/components/layout/TopBar";
import { useUiStore } from "@/stores/ui";
import api from "@/lib/api";
import type { FeedbackCategory } from "@/types";

const CATEGORIES: { value: FeedbackCategory; label: string }[] = [
  { value: "BUG", label: "버그 리포트" },
  { value: "FEATURE", label: "기능 제안" },
  { value: "GENERAL", label: "일반" },
];

export default function FeedbackNewPage() {
  const router = useRouter();
  const showToast = useUiStore((s) => s.showToast);

  const [category, setCategory] = useState<FeedbackCategory>("GENERAL");
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const isValid = title.trim().length >= 2 && content.trim().length >= 5;

  const handleSubmit = async () => {
    if (!isValid || loading) return;
    setLoading(true);
    try {
      await api.post("/feedbacks", {
        category,
        title: title.trim(),
        content: content.trim(),
      });
      showToast("피드백이 등록되었습니다.", "success");
      router.back();
    } catch {
      showToast("등록에 실패했습니다.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar
        title="피드백 작성"
        showBack
        rightContent={
          <button
            onClick={handleSubmit}
            disabled={!isValid || loading}
            className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground disabled:opacity-40"
          >
            {loading ? "등록 중..." : "등록"}
          </button>
        }
      />

      <div className="px-4 pt-6">
        {/* Category */}
        <div className="flex gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.value}
              onClick={() => setCategory(cat.value)}
              className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                category === cat.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent text-foreground"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Title */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="제목"
          className="mt-4 w-full border-b border-border bg-transparent pb-3 text-base font-semibold text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
        />

        {/* Content */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="자세한 내용을 작성해주세요..."
          className="mt-3 min-h-[200px] w-full resize-none bg-transparent text-sm leading-relaxed text-foreground placeholder:text-muted focus:outline-none"
        />
      </div>
    </div>
  );
}
