"use client";

import { useRouter } from "next/navigation";

interface TopBarProps {
  title?: React.ReactNode;
  showBack?: boolean;
  rightContent?: React.ReactNode;
  onTitleClick?: () => void;
}

export function TopBar({
  title,
  showBack = false,
  rightContent,
  onTitleClick,
}: TopBarProps) {
  const router = useRouter();

  return (
    <header className="safe-top sticky top-0 z-sticky flex h-14 items-center justify-between border-b border-border bg-background/80 px-4 backdrop-blur-sm">
      <div className="flex items-center gap-2">
        {showBack && (
          <button
            onClick={() => router.back()}
            className="flex h-9 w-9 items-center justify-center rounded-full text-foreground hover:bg-accent"
            aria-label="뒤로가기"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M15 18l-6-6 6-6" />
            </svg>
          </button>
        )}
        {title && (
          typeof title === "string" ? (
            <h1
              className={`text-lg font-bold text-foreground ${onTitleClick ? "cursor-pointer" : ""}`}
              onClick={onTitleClick}
            >
              {title}
            </h1>
          ) : (
            <div onClick={onTitleClick} className={onTitleClick ? "cursor-pointer" : ""}>
              {title}
            </div>
          )
        )}
      </div>
      {rightContent && <div className="flex items-center gap-1">{rightContent}</div>}
    </header>
  );
}
