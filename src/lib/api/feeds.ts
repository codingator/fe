import api from "@/lib/api";
import type { Feed, FeedListResponse, Schedule } from "@/types";

// ===== Feeds =====

export async function getFeeds(
  spaceId: number,
  params?: { size?: number; lastFeedId?: number }
): Promise<FeedListResponse> {
  return (await api.get("/feeds", {
    params: { spaceId, size: params?.size ?? 20, lastFeedId: params?.lastFeedId },
  })) as unknown as FeedListResponse;
}

export async function getFeed(feedId: number): Promise<Feed> {
  return (await api.get(`/feeds/${feedId}`)) as unknown as Feed;
}

export async function toggleLike(feedId: number): Promise<{ liked: boolean; likeCount: number }> {
  return (await api.post(`/feeds/${feedId}/like`)) as unknown as { liked: boolean; likeCount: number };
}

export async function togglePin(feedId: number): Promise<{ isPinned: boolean }> {
  return (await api.patch(`/feeds/${feedId}/pin`)) as unknown as { isPinned: boolean };
}

export async function deleteFeed(feedId: number): Promise<void> {
  await api.delete(`/feeds/${feedId}`);
}

// ===== Schedules =====

export async function getSchedules(
  spaceId: number,
  startDate: string,
  endDate: string
): Promise<Schedule[]> {
  return (await api.get("/schedules", {
    params: { spaceId, startDate, endDate },
  })) as unknown as Schedule[];
}

// ===== Notices (urgent) =====

export async function getUrgentNotice(): Promise<{ id: number; title: string } | null> {
  try {
    const notices = (await api.get("/notices", {
      params: { category: "NOTICE", size: 1 },
    })) as unknown as { notices: Array<{ id: number; title: string; isUrgent: boolean }> };
    const urgent = notices.notices?.find((n) => n.isUrgent);
    return urgent ? { id: urgent.id, title: urgent.title } : null;
  } catch {
    return null;
  }
}
