"use client";

import type { SpaceMember } from "@/types";
import { RoleBadge } from "./RoleBadge";

interface MemberCardProps {
  member: SpaceMember;
  onClick?: () => void;
}

export function MemberCard({ member, onClick }: MemberCardProps) {
  return (
    <button
      onClick={onClick}
      className="flex w-full items-center gap-3 rounded-xl px-3 py-3 transition-colors hover:bg-accent"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-accent text-sm font-bold text-foreground">
        {member.profileUrl ? (
          <img src={member.profileUrl} alt="" className="h-full w-full rounded-full object-cover" />
        ) : (
          member.nickname.charAt(0)
        )}
      </div>
      <div className="flex-1 text-left">
        <p className="text-sm font-semibold text-foreground">{member.nickname}</p>
      </div>
      <RoleBadge role={member.role} />
    </button>
  );
}
