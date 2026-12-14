import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { AuthenticatedUser } from "./authenticationApi";

type SessionState = {
  token: string | null;
  user: AuthenticatedUser | null;
  setSession: (token: string, user: AuthenticatedUser) => void;
  clearSession: () => void;
};

export const useSessionStore = create<SessionState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setSession: (token, user) => set({ token, user }),
      clearSession: () => set({ token: null, user: null }),
    }),
    { name: "zee-chat-session" },
  ),
);
