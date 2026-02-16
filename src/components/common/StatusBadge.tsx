"use client";

import type { FeedbackStatus } from "@/types";

interface StatusBadgeProps {
  status: FeedbackStatus;
}

const STATUS_CONFIG: Record<FeedbackStatus, { label: string; className: string }> = {
  OPEN: { label: "접수", className: "bg-info/10 text-info" },
  IN_PROGRESS: { label: "처리중", className: "bg-warning/10 text-warning" },
  RESOLVED: { label: "해결", className: "bg-success/10 text-success" },
  CLOSED: { label: "종료", className: "bg-accent text-muted" },
};

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = STATUS_CONFIG[status];
  return (
    <span className={`rounded-md px-2 py-0.5 text-[11px] font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}
