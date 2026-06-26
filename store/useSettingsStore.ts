import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { AppSettings, ThemeMode } from "@/types";

interface SettingsState extends AppSettings {
  seeded: boolean;
  setTheme: (theme: ThemeMode) => void;
  toggleNotifications: () => void;
  toggleDailyReminder: () => void;
  toggleCalendarSync: () => void;
  toggleAi: () => void;
  toggleReduceMotion: () => void;
  toggleHighContrast: () => void;
  setSeeded: (v: boolean) => void;
}

export const useSettingsStore = create<SettingsState>()(
  persist(
    (set) => ({
      theme: "system",
      notificationsEnabled: true,
      dailyPlanningReminder: true,
      calendarSyncEnabled: false,
      aiEnabled: true,
      reduceMotion: false,
      highContrast: false,
      seeded: false,
      setTheme: (theme) => set({ theme }),
      toggleNotifications: () =>
        set((s) => ({ notificationsEnabled: !s.notificationsEnabled })),
      toggleDailyReminder: () =>
        set((s) => ({ dailyPlanningReminder: !s.dailyPlanningReminder })),
      toggleCalendarSync: () =>
        set((s) => ({ calendarSyncEnabled: !s.calendarSyncEnabled })),
      toggleAi: () => set((s) => ({ aiEnabled: !s.aiEnabled })),
      toggleReduceMotion: () => set((s) => ({ reduceMotion: !s.reduceMotion })),
      toggleHighContrast: () => set((s) => ({ highContrast: !s.highContrast })),
      setSeeded: (seeded) => set({ seeded }),
    }),
    {
      name: "overtime-settings",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
