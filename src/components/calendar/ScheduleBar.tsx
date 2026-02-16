"use client";

import type { Schedule } from "@/types";

interface ScheduleBarProps {
  schedule: Schedule;
  position: "start" | "mid" | "end" | "single";
}

export function ScheduleBar({ schedule, position }: ScheduleBarProps) {
  const roundedClass =
    position === "start"
      ? "rounded-l-full"
      : position === "end"
        ? "rounded-r-full"
        : position === "single"
          ? "rounded-full"
          : "";

  return (
    <div
      className={`h-5 px-2 text-[11px] font-medium leading-5 text-white truncate ${roundedClass}`}
      style={{ backgroundColor: schedule.spaceColor || "#0D9488" }}
    >
      {(position === "start" || position === "single") && schedule.title}
    </div>
  );
}
