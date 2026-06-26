import { create } from "zustand";
import type { TimelineView } from "@/types";

interface TimelineState {
  view: TimelineView;
  selectedDate: string;
  setView: (view: TimelineView) => void;
  setSelectedDate: (date: string) => void;
}

export const useTimelineStore = create<TimelineState>((set) => ({
  view: "week",
  selectedDate: new Date().toISOString().slice(0, 10),
  setView: (view) => set({ view }),
  setSelectedDate: (selectedDate) => set({ selectedDate }),
}));
