import { create } from "zustand";
import type { ThemeMode } from "@/types";

interface ToastData {
  message: string;
  type: "success" | "error" | "info";
}

interface BottomSheetData {
  type: string;
  data?: unknown;
}

interface UiState {
  toast: ToastData | null;
  bottomSheet: BottomSheetData | null;
  theme: ThemeMode;

  showToast: (message: string, type?: ToastData["type"]) => void;
  hideToast: () => void;
  openBottomSheet: (type: string, data?: unknown) => void;
  closeBottomSheet: () => void;
  setTheme: (theme: ThemeMode) => void;
}

export const useUiStore = create<UiState>((set) => ({
  toast: null,
  bottomSheet: null,
  theme: (typeof window !== "undefined"
    ? (localStorage.getItem("theme") as ThemeMode)
    : null) || "system",

  showToast: (message, type = "info") => {
    set({ toast: { message, type } });
    setTimeout(() => set({ toast: null }), 3000);
  },

  hideToast: () => set({ toast: null }),

  openBottomSheet: (type, data) => set({ bottomSheet: { type, data } }),

  closeBottomSheet: () => set({ bottomSheet: null }),

  setTheme: (theme) => {
    if (typeof window !== "undefined") {
      localStorage.setItem("theme", theme);

      if (theme === "dark") {
        document.documentElement.setAttribute("data-theme", "dark");
      } else if (theme === "light") {
        document.documentElement.setAttribute("data-theme", "light");
      } else {
        document.documentElement.removeAttribute("data-theme");
      }
    }
    set({ theme });
  },
}));
