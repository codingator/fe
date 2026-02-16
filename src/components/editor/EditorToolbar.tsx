"use client";

type ContentType = "text" | "photo" | "checklist";

interface EditorToolbarProps {
  activeType: ContentType;
  onTypeChange: (type: ContentType) => void;
  onAddImage: () => void;
  onToggleSchedule: () => void;
  hasSchedule: boolean;
}

export function EditorToolbar({ activeType, onTypeChange, onAddImage, onToggleSchedule, hasSchedule }: EditorToolbarProps) {
  return (
    <div className="flex items-center gap-1 border-t border-border bg-background px-4 py-2">
      <button
        onClick={() => onTypeChange("text")}
        className={`rounded-lg px-3 py-2 text-xs font-medium ${
          activeType === "text" ? "bg-primary/10 text-primary" : "text-muted"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-0.5">
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
          <polyline points="14 2 14 8 20 8" />
          <line x1="16" y1="13" x2="8" y2="13" />
          <line x1="16" y1="17" x2="8" y2="17" />
        </svg>
        텍스트
      </button>

      <button
        onClick={() => { onTypeChange("photo"); onAddImage(); }}
        className={`rounded-lg px-3 py-2 text-xs font-medium ${
          activeType === "photo" ? "bg-primary/10 text-primary" : "text-muted"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-0.5">
          <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
          <circle cx="8.5" cy="8.5" r="1.5" />
          <polyline points="21 15 16 10 5 21" />
        </svg>
        사진
      </button>

      <button
        onClick={() => onTypeChange("checklist")}
        className={`rounded-lg px-3 py-2 text-xs font-medium ${
          activeType === "checklist" ? "bg-primary/10 text-primary" : "text-muted"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-0.5">
          <path d="M9 11l3 3L22 4" />
          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
        </svg>
        체크리스트
      </button>

      <div className="flex-1" />

      <button
        onClick={onToggleSchedule}
        className={`rounded-lg px-3 py-2 text-xs font-medium ${
          hasSchedule ? "bg-primary/10 text-primary" : "text-muted"
        }`}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="mx-auto mb-0.5">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        일정
      </button>
    </div>
  );
}
