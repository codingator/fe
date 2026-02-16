"use client";

import { useState, useMemo } from "react";
import type { Schedule } from "@/types";

interface WeeklyCalendarProps {
  schedules: Schedule[];
  onDateSelect?: (date: Date) => void;
}

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"];

function getWeekDates(baseDate: Date): Date[] {
  const start = new Date(baseDate);
  start.setDate(start.getDate() - start.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return d;
  });
}

function isSameDay(a: Date, b: Date): boolean {
  return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
}

function hasScheduleOnDate(date: Date, schedules: Schedule[]): boolean {
  const dateStart = new Date(date);
  dateStart.setHours(0, 0, 0, 0);
  const dateEnd = new Date(date);
  dateEnd.setHours(23, 59, 59, 999);

  return schedules.some((s) => {
    const start = new Date(s.startAt);
    const end = new Date(s.endAt);
    return start <= dateEnd && end >= dateStart;
  });
}

export function WeeklyCalendar({ schedules, onDateSelect }: WeeklyCalendarProps) {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [weekOffset, setWeekOffset] = useState(0);

  const baseDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + weekOffset * 7);
    return d;
  }, [weekOffset]);

  const weekDates = useMemo(() => getWeekDates(baseDate), [baseDate]);
  const today = new Date();

  const handleSelect = (date: Date) => {
    setSelectedDate(date);
    onDateSelect?.(date);
  };

  const monthLabel = `${weekDates[0].getFullYear()}년 ${weekDates[0].getMonth() + 1}월`;

  return (
    <div className="bg-card">
      {/* Month header with nav */}
      <div className="flex items-center justify-between px-4 py-2">
        <button onClick={() => setWeekOffset((w) => w - 1)} className="p-1 text-muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="15 18 9 12 15 6" />
          </svg>
        </button>
        <span className="text-sm font-semibold text-foreground">{monthLabel}</span>
        <button onClick={() => setWeekOffset((w) => w + 1)} className="p-1 text-muted">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <polyline points="9 18 15 12 9 6" />
          </svg>
        </button>
      </div>

      {/* Day labels */}
      <div className="grid grid-cols-7 px-2">
        {DAY_LABELS.map((label, i) => (
          <div key={label} className={`py-1 text-center text-[11px] font-medium ${i === 0 ? "text-error" : i === 6 ? "text-info" : "text-muted"}`}>
            {label}
          </div>
        ))}
      </div>

      {/* Date cells */}
      <div className="grid grid-cols-7 px-2 pb-2">
        {weekDates.map((date) => {
          const isToday = isSameDay(date, today);
          const isSelected = isSameDay(date, selectedDate);
          const hasDot = hasScheduleOnDate(date, schedules);
          const dayOfWeek = date.getDay();

          return (
            <button
              key={date.toISOString()}
              onClick={() => handleSelect(date)}
              className="flex flex-col items-center gap-0.5 py-1.5"
            >
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                  isSelected
                    ? "bg-primary text-white"
                    : isToday
                      ? "bg-primary/10 text-primary"
                      : dayOfWeek === 0
                        ? "text-error"
                        : dayOfWeek === 6
                          ? "text-info"
                          : "text-foreground"
                }`}
              >
                {date.getDate()}
              </span>
              <div className={`h-1 w-1 rounded-full ${hasDot ? "bg-primary" : "bg-transparent"}`} />
            </button>
          );
        })}
      </div>
    </div>
  );
}
