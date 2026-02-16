"use client";

import { useState, useMemo } from "react";
import type { Schedule } from "@/types";
import { ScheduleBar } from "./ScheduleBar";

interface CalendarGridProps {
  schedules: Schedule[];
  onDateSelect?: (date: Date) => void;
}

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function getMonthGrid(year: number, month: number): (Date | null)[][] {
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startOffset = firstDay.getDay();

  const weeks: (Date | null)[][] = [];
  let currentWeek: (Date | null)[] = Array(startOffset).fill(null);

  for (let d = 1; d <= lastDay.getDate(); d++) {
    currentWeek.push(new Date(year, month, d));
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  }

  if (currentWeek.length > 0) {
    while (currentWeek.length < 7) currentWeek.push(null);
    weeks.push(currentWeek);
  }

  return weeks;
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function getSchedulePosition(date: Date, schedule: Schedule): "start" | "mid" | "end" | "single" {
  const start = new Date(schedule.startAt);
  start.setHours(0, 0, 0, 0);
  const end = new Date(schedule.endAt);
  end.setHours(0, 0, 0, 0);
  const current = new Date(date);
  current.setHours(0, 0, 0, 0);

  if (isSameDay(start, end)) return "single";
  if (isSameDay(current, start)) return "start";
  if (isSameDay(current, end)) return "end";
  return "mid";
}

function getSchedulesForDate(date: Date, schedules: Schedule[]): Schedule[] {
  const dateStart = new Date(date);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(date);
  dateEnd.setHours(23, 59, 59, 999);

  return schedules.filter((s) => {
    const start = new Date(s.startAt);
    const end = new Date(s.endAt);
    return start <= dateEnd && end >= dateStart;
  });
}

export function CalendarGrid({ schedules, onDateSelect }: CalendarGridProps) {
  const today = new Date();
  const [year, setYear] = useState(today.getFullYear());
  const [month, setMonth] = useState(today.getMonth());

  const weeks = useMemo(() => getMonthGrid(year, month), [year, month]);

  const goToPrev = () => {
    if (month === 0) {
      setYear(year - 1);
      setMonth(11);
    } else {
      setMonth(month - 1);
    }
  };

  const goToNext = () => {
    if (month === 11) {
      setYear(year + 1);
      setMonth(0);
    } else {
      setMonth(month + 1);
    }
  };

  return (
    <div className="bg-card">
      {/* Month header */}
      <div className="flex items-center justify-between px-4 py-3">
        <button onClick={goToPrev} className="p-1 text-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span className="text-base font-bold text-foreground">
          {year}년 {month + 1}월
        </span>
        <button onClick={goToNext} className="p-1 text-muted">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 border-b border-border px-1">
        {DAY_LABELS.map((label, i) => (
          <div
            key={label}
            className={`py-2 text-center text-xs font-medium ${
              i === 0 ? "text-error" : i === 6 ? "text-info" : "text-muted"
            }`}
          >
            {label}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="px-1">
        {weeks.map((week, wi) => (
          <div key={wi} className="grid grid-cols-7">
            {week.map((date, di) => {
              if (!date) {
                return <div key={`empty-${di}`} className="min-h-[72px]" />;
              }

              const isToday = isSameDay(date, today);
              const daySchedules = getSchedulesForDate(date, schedules);

              return (
                <button
                  key={date.toISOString()}
                  onClick={() => onDateSelect?.(date)}
                  className="flex min-h-[72px] flex-col items-stretch border-b border-r border-border p-0.5"
                >
                  <span
                    className={`mb-0.5 self-center flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                      isToday
                        ? "bg-primary text-white font-bold"
                        : di === 0
                          ? "text-error"
                          : di === 6
                            ? "text-info"
                            : "text-foreground"
                    }`}
                  >
                    {date.getDate()}
                  </span>
                  <div className="flex flex-col gap-px">
                    {daySchedules.slice(0, 2).map((s) => (
                      <ScheduleBar key={s.id} schedule={s} position={getSchedulePosition(date, s)} />
                    ))}
                    {daySchedules.length > 2 && (
                      <span className="text-[10px] text-muted text-center">+{daySchedules.length - 2}</span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
