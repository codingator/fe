"use client";

import { useEffect, useState } from "react";
import { TopBar } from "@/components/layout/TopBar";
import api from "@/lib/api";
import type { Notification } from "@/types";
import { EmptyState } from "@/components/common/EmptyState";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBell } from "@fortawesome/free-solid-svg-icons";

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const data = (await api.get("/notifications")) as unknown as Notification[];
        setNotifications(data || []);
      } catch {
        /* ignore */
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const handleMarkRead = async (id: number) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, isRead: true } : n))
      );
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="min-h-dvh bg-background">
      <TopBar title="알림" showBack />

      {loading ? (
        <div className="flex justify-center py-20">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-border border-t-primary" />
        </div>
      ) : notifications.length === 0 ? (
        <EmptyState
          icon={<FontAwesomeIcon icon={faBell} className="text-4xl text-gray-300" />}
          message="알림이 없습니다"
        />
      ) : (
        <div className="divide-y divide-border">
          {notifications.map((notification) => (
            <button
              key={notification.id}
              onClick={() => !notification.isRead && handleMarkRead(notification.id)}
              className={`flex w-full items-start gap-3 px-4 py-4 text-left ${
                notification.isRead ? "opacity-60" : "bg-primary/5"
              }`}
            >
              <div className={`mt-1 h-2 w-2 shrink-0 rounded-full ${notification.isRead ? "bg-transparent" : "bg-primary"}`} />
              <div className="flex-1">
                <p className="text-sm text-foreground">{notification.message}</p>
                <p className="mt-1 text-xs text-muted">
                  {formatRelative(notification.createdAt)}
                </p>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function formatRelative(dateStr: string): string {
  const diff = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (diff < 60) return "방금 전";
  if (diff < 3600) return `${Math.floor(diff / 60)}분 전`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}시간 전`;
  if (diff < 604800) return `${Math.floor(diff / 86400)}일 전`;
  return new Date(dateStr).toLocaleDateString("ko-KR", { month: "short", day: "numeric" });
}
