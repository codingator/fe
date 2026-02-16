"use client";

interface DdayBadgeProps {
  targetDate: string;
}

export function DdayBadge({ targetDate }: DdayBadgeProps) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(targetDate);
  target.setHours(0, 0, 0, 0);

  const diff = Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  let label: string;
  let colorClass: string;

  if (diff === 0) {
    label = "D-Day";
    colorClass = "bg-error/10 text-error";
  } else if (diff > 0) {
    label = `D-${diff}`;
    colorClass = diff <= 3 ? "bg-warning/10 text-warning" : "bg-accent text-muted";
  } else {
    label = `D+${Math.abs(diff)}`;
    colorClass = "bg-accent text-muted";
  }

  return (
    <span className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${colorClass}`}>
      {label}
    </span>
  );
}
