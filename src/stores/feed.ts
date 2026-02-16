import { create } from "zustand";
import type { Feed, FeedViewMode } from "@/types";
import { getFeeds } from "@/lib/api/feeds";

interface FeedState {
  feeds: Feed[];
  pinnedFeeds: Feed[];
  nextCursor: number | null;
  hasNext: boolean;
  isLoading: boolean;
  viewMode: FeedViewMode;

  fetchFeeds: (spaceId: number, reset?: boolean) => Promise<void>;
  loadMore: (spaceId: number) => Promise<void>;
  setViewMode: (mode: FeedViewMode) => void;
  updateFeed: (feedId: number, updates: Partial<Feed>) => void;
  removeFeed: (feedId: number) => void;
  reset: () => void;
}

export const useFeedStore = create<FeedState>((set, get) => ({
  feeds: [],
  pinnedFeeds: [],
  nextCursor: null,
  hasNext: false,
  isLoading: false,
  viewMode: "card",

  fetchFeeds: async (spaceId, reset = true) => {
    set({ isLoading: true });
    try {
      const result = await getFeeds(spaceId);
      const pinned = result.feeds.filter((f) => f.isPinned);
      const normal = result.feeds.filter((f) => !f.isPinned);
      set({
        feeds: reset ? normal : [...get().feeds, ...normal],
        pinnedFeeds: reset ? pinned : get().pinnedFeeds,
        nextCursor: result.nextCursor,
        hasNext: result.hasNext,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  loadMore: async (spaceId) => {
    const { nextCursor, hasNext, isLoading } = get();
    if (!hasNext || isLoading || !nextCursor) return;
    set({ isLoading: true });
    try {
      const result = await getFeeds(spaceId, { lastFeedId: nextCursor });
      set({
        feeds: [...get().feeds, ...result.feeds],
        nextCursor: result.nextCursor,
        hasNext: result.hasNext,
        isLoading: false,
      });
    } catch {
      set({ isLoading: false });
    }
  },

  setViewMode: (mode) => set({ viewMode: mode }),

  updateFeed: (feedId, updates) =>
    set((state) => ({
      feeds: state.feeds.map((f) => (f.id === feedId ? { ...f, ...updates } : f)),
      pinnedFeeds: state.pinnedFeeds.map((f) => (f.id === feedId ? { ...f, ...updates } : f)),
    })),

  removeFeed: (feedId) =>
    set((state) => ({
      feeds: state.feeds.filter((f) => f.id !== feedId),
      pinnedFeeds: state.pinnedFeeds.filter((f) => f.id !== feedId),
    })),

  reset: () =>
    set({
      feeds: [],
      pinnedFeeds: [],
      nextCursor: null,
      hasNext: false,
      isLoading: false,
    }),
}));
