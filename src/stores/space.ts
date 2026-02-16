import { create } from "zustand";
import type { Space } from "@/types";
import api from "@/lib/api";

interface SpaceState {
  spaces: Space[];
  currentSpaceId: number | null;
  isLoading: boolean;

  fetchSpaces: () => Promise<void>;
  selectSpace: (id: number | null) => void;
  setDefaultSpace: (id: number) => Promise<void>;
}

export const useSpaceStore = create<SpaceState>((set, get) => ({
  spaces: [],
  currentSpaceId: null,
  isLoading: false,

  fetchSpaces: async () => {
    set({ isLoading: true });
    try {
      const spaces = (await api.get("/spaces")) as unknown as Space[];
      set({ spaces, isLoading: false });

      // 현재 선택된 그룹이 없으면 첫 번째 그룹 선택
      if (!get().currentSpaceId && spaces.length > 0) {
        set({ currentSpaceId: spaces[0].id });
      }
    } catch {
      set({ isLoading: false });
    }
  },

  selectSpace: (id) => set({ currentSpaceId: id }),

  setDefaultSpace: async (id) => {
    await api.patch("/users/default-space", { spaceId: id });
    set((state) => ({
      spaces: state.spaces.map((s) => ({
        ...s,
      })),
    }));
  },
}));
