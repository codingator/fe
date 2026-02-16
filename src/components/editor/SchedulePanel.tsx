"use client";

interface ScheduleData {
  title: string;
  startAt: string;
  endAt: string;
  isAllDay: boolean;
}

interface SchedulePanelProps {
  value: ScheduleData | null;
  onChange: (data: ScheduleData | null) => void;
}

export function SchedulePanel({ value, onChange }: SchedulePanelProps) {
  if (!value) {
    return (
      <button
        onClick={() =>
          onChange({
            title: "",
            startAt: new Date().toISOString().slice(0, 16),
            endAt: new Date().toISOString().slice(0, 16),
            isAllDay: false,
          })
        }
        className="flex items-center gap-2 rounded-xl border border-dashed border-border px-4 py-3 text-sm text-muted"
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
        일정 연결하기
      </button>
    );
  }

  const update = (partial: Partial<ScheduleData>) => {
    onChange({ ...value, ...partial });
  };

  return (
    <div className="space-y-3 rounded-xl border border-border p-4">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-foreground">일정 연결</span>
        <button onClick={() => onChange(null)} className="text-xs text-muted">
          제거
        </button>
      </div>

      <input
        type="text"
        value={value.title}
        onChange={(e) => update({ title: e.target.value })}
        placeholder="일정 제목"
        className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground placeholder:text-muted focus:border-primary focus:outline-none"
      />

      <label className="flex items-center gap-2 text-sm text-foreground">
        <input
          type="checkbox"
          checked={value.isAllDay}
          onChange={(e) => update({ isAllDay: e.target.checked })}
          className="rounded border-border accent-primary"
        />
        종일
      </label>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <label className="mb-1 block text-xs text-muted">시작</label>
          <input
            type={value.isAllDay ? "date" : "datetime-local"}
            value={value.isAllDay ? value.startAt.slice(0, 10) : value.startAt}
            onChange={(e) => update({ startAt: e.target.value })}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs text-muted">종료</label>
          <input
            type={value.isAllDay ? "date" : "datetime-local"}
            value={value.isAllDay ? value.endAt.slice(0, 10) : value.endAt}
            onChange={(e) => update({ endAt: e.target.value })}
            className="w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
