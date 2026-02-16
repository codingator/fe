"use client";

import { useRouter } from "next/navigation";

export default function SpaceSelectPage() {
  const router = useRouter();

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-background px-6">
      <div className="mb-12 flex flex-col items-center gap-2">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-primary">
          <span className="text-3xl font-bold text-primary-foreground">D</span>
        </div>
        <h1 className="text-xl font-bold text-foreground">다락에 오신 것을 환영해요!</h1>
        <p className="text-center text-sm text-muted">
          새로운 다락을 만들거나<br />초대 코드로 입장할 수 있어요
        </p>
      </div>

      <div className="w-full max-w-sm space-y-3">
        <button
          onClick={() => router.push("/space/new")}
          className="flex w-full items-center gap-3 rounded-xl bg-primary px-5 py-4 text-left transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/20">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-primary-foreground">새 다락 만들기</p>
            <p className="text-xs text-primary-foreground/70">나만의 공간을 만들어보세요</p>
          </div>
        </button>

        <button
          onClick={() => router.push("/space/join")}
          className="flex w-full items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-left transition-opacity hover:opacity-90"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-accent">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary">
              <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
              <polyline points="10 17 15 12 10 7" />
              <line x1="15" y1="12" x2="3" y2="12" />
            </svg>
          </div>
          <div>
            <p className="text-sm font-semibold text-foreground">초대 코드로 입장</p>
            <p className="text-xs text-muted">받은 코드를 입력해주세요</p>
          </div>
        </button>
      </div>
    </div>
  );
}
