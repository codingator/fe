"use client";

import type { Feedback } from "@/types";
import { StatusBadge } from "./StatusBadge";

interface FeedbackCardProps {
  feedback: Feedback;
}

const CATEGORY_LABEL: Record<string, string> = {
  BUG: "버그",
  FEATURE: "기능 제안",
  GENERAL: "일반",
};

export function FeedbackCard({ feedback }: FeedbackCardProps) {
  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <span className="text-xs text-muted">
          {CATEGORY_LABEL[feedback.category] || feedback.category}
        </span>
        <StatusBadge status={feedback.status} />
      </div>
      <h3 className="mt-2 text-sm font-semibold text-foreground">{feedback.title}</h3>
      <p className="mt-1 line-clamp-2 text-xs text-muted">{feedback.content}</p>
      <p className="mt-2 text-[11px] text-muted">
        {new Date(feedback.createdAt).toLocaleDateString("ko-KR", {
          year: "numeric",
          month: "short",
          day: "numeric",
        })}
      </p>
    </div>
  );
}
