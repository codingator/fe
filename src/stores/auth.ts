import { create } from "zustand";
import type { User } from "@/types";
import api from "@/lib/api";

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;

  login: (provider: string, tokenOrCode: string, type?: "token" | "code") => Promise<{ isNewUser: boolean }>;
  emailLogin: (email: string, password: string) => Promise<{ isNewUser: boolean }>;
  emailSignup: (email: string, password: string, nickname: string) => Promise<{ isNewUser: boolean }>;
  logout: () => void;
  fetchUser: () => Promise<void>;
  setUser: (user: User) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  login: async (provider, tokenOrCode, type = "token") => {
    const body = type === "code" ? { code: tokenOrCode } : { token: tokenOrCode };
    const data = await api.post(`/auth/login/${provider}`, body);
    const { accessToken, refreshToken, isNewUser } = data as unknown as {
      accessToken: string;
      refreshToken: string;
      isNewUser: boolean;
    };

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    set({ isAuthenticated: true });

    return { isNewUser };
  },

  emailLogin: async (email, password) => {
    const data = await api.post("/auth/email/login", { email, password });
    const { accessToken, refreshToken, isNewUser } = data as unknown as {
      accessToken: string;
      refreshToken: string;
      isNewUser: boolean;
    };

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    set({ isAuthenticated: true });

    return { isNewUser };
  },

  emailSignup: async (email, password, nickname) => {
    const data = await api.post("/auth/email/signup", { email, password, nickname });
    const { accessToken, refreshToken, isNewUser } = data as unknown as {
      accessToken: string;
      refreshToken: string;
      isNewUser: boolean;
    };

    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);
    set({ isAuthenticated: true });

    return { isNewUser };
  },

  logout: () => {
    localStorage.removeItem("accessToken");
    localStorage.removeItem("refreshToken");
    set({ user: null, isAuthenticated: false });
    window.location.href = "/login";
  },

  fetchUser: async () => {
    try {
      const user = (await api.get("/users/me")) as unknown as User;
      set({ user, isAuthenticated: true, isLoading: false });
    } catch {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  setUser: (user) => set({ user }),
}));
