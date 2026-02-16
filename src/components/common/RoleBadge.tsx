"use client";

import type { SpaceRole } from "@/types";

interface RoleBadgeProps {
  role: SpaceRole;
}

const ROLE_CONFIG: Record<SpaceRole, { label: string; className: string }> = {
  OWNER: { label: "방장", className: "bg-primary/10 text-primary" },
  ADMIN: { label: "관리자", className: "bg-warning/10 text-warning" },
  EDITOR: { label: "에디터", className: "bg-info/10 text-info" },
  MEMBER: { label: "멤버", className: "bg-accent text-muted" },
  GUEST: { label: "게스트", className: "bg-accent text-muted" },
};

export function RoleBadge({ role }: RoleBadgeProps) {
  const config = ROLE_CONFIG[role];
  return (
    <span className={`rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${config.className}`}>
      {config.label}
    </span>
  );
}
