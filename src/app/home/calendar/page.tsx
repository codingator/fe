"use client";

import { useEffect, useState, useMemo } from "react";
import { TopBar } from "@/components/layout/TopBar";
import { BottomNav } from "@/components/layout/BottomNav";
import { CalendarGrid } from "@/components/calendar/CalendarGrid";
import { useSpaceStore } from "@/stores/space";
import type { Schedule } from "@/types";
import { getSchedules } from "@/lib/api/feeds";

export default function CalendarPage() {
  const currentSpaceId = useSpaceStore((s) => s.currentSpaceId);
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);

  useEffect(() => {
    if (!currentSpaceId) return;

    // Fetch 3 months of schedules
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
    const end = new Date(now.getFullYear(), now.getMonth() + 2, 0);

    getSchedules(
      currentSpaceId,
      start.toISOString().split("T")[0],
      end.toISOString().split("T")[0]
    )
      .then(setSchedules)
      .catch(() => {});
  }, [currentSpaceId]);

  const selectedSchedules = useMemo(() => {
    if (!selectedDate) return [];
    const dateStart = new Date(selectedDate);
    dateStart.setHours(0, 0, 0, 0);
    const dateEnd = new Date(selectedDate);
    dateEnd.setHours(23, 59, 59, 999);

    return schedules.filter((s) => {
      const start = new Date(s.startAt);
      const end = new Date(s.endAt);
      return start <= dateEnd && end >= dateStart;
    });
  }, [selectedDate, schedules]);

  return (
    <div className="min-h-dvh bg-background pb-20">
      <TopBar title="캘린더" showBack />

      <CalendarGrid schedules={schedules} onDateSelect={setSelectedDate} />

      {/* Selected date schedules */}
      {selectedDate && (
        <div className="mt-4 px-4">
          <h3 className="mb-2 text-sm font-semibold text-foreground">
            {selectedDate.getMonth() + 1}월 {selectedDate.getDate()}일 일정
          </h3>
          {selectedSchedules.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted">일정이 없습니다</p>
          ) : (
            <div className="space-y-2">
              {selectedSchedules.map((schedule) => (
                <div
                  key={schedule.id}
                  className="flex items-center gap-3 rounded-xl border border-border p-3"
                >
                  <div
                    className="h-8 w-1 rounded-full"
                    style={{ backgroundColor: schedule.spaceColor || "#0D9488" }}
                  />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-foreground">{schedule.title}</p>
                    <p className="text-xs text-muted">
                      {schedule.isAllDay
                        ? "종일"
                        : `${formatTime(schedule.startAt)} - ${formatTime(schedule.endAt)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <BottomNav />
    </div>
  );
}

function formatTime(dateStr: string): string {
  return new Date(dateStr).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}
