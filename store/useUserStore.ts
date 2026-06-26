import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { User } from "@/types";

interface UserState {
  user: User | null;
  isAuthenticated: boolean;
  hydrated: boolean;
  setUser: (user: User | null) => void;
  updateUser: (patch: Partial<User>) => void;
  completeOnboarding: () => void;
  logout: () => void;
  setHydrated: (v: boolean) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      user: null,
      isAuthenticated: false,
      hydrated: false,
      setUser: (user) => set({ user, isAuthenticated: Boolean(user) }),
      updateUser: (patch) =>
        set((s) => (s.user ? { user: { ...s.user, ...patch } } : s)),
      completeOnboarding: () =>
        set((s) => (s.user ? { user: { ...s.user, onboardingComplete: true } } : s)),
      logout: () => set({ user: null, isAuthenticated: false }),
      setHydrated: (hydrated) => set({ hydrated }),
    }),
    {
      name: "overtime-user",
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
      partialize: (s) => ({ user: s.user, isAuthenticated: s.isAuthenticated }),
    },
  ),
);
