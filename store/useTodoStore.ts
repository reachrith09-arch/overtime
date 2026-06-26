import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { TodoDraftItem } from "@/types";
import { generateId } from "@/utils/date";
import { mergeUniqueTasks, parseTodoLines } from "@/utils/parseTodoLines";

interface TodoState {
  items: TodoDraftItem[];
  bulkText: string;
  addItem: (title: string, notes?: string) => void;
  removeItem: (id: string) => void;
  updateItem: (id: string, title: string) => void;
  setBulkText: (text: string) => void;
  importBulkText: () => number;
  getAllTaskTitles: () => string[];
  clearAll: () => void;
}

export const useTodoStore = create<TodoState>()(
  persist(
    (set, get) => ({
      items: [],
      bulkText: "",
      addItem: (title, notes) => {
        const trimmed = title.trim();
        if (!trimmed) return;
        set((s) => ({
          items: [...s.items, { id: generateId("todo"), title: trimmed, notes: notes?.trim() || undefined }],
        }));
      },
      removeItem: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
      updateItem: (id, title) =>
        set((s) => ({
          items: s.items.map((i) => (i.id === id ? { ...i, title: title.trim() } : i)),
        })),
      setBulkText: (bulkText) => set({ bulkText }),
      importBulkText: () => {
        const lines = parseTodoLines(get().bulkText);
        if (lines.length === 0) return 0;
        const existingItems = get().items;
        const existing = existingItems.map((i) => i.title);
        const merged = mergeUniqueTasks(existing, lines);
        const newCount = merged.length - existing.length;
        set({
          items: merged.map((title) => {
            const found = existingItems.find((i) => i.title.toLowerCase() === title.toLowerCase());
            return found ?? { id: generateId("todo"), title };
          }),
          bulkText: "",
        });
        return newCount;
      },
      getAllTaskTitles: () => {
        const fromItems = get().items.map((i) => i.title);
        const fromDraft = parseTodoLines(get().bulkText);
        return mergeUniqueTasks(fromItems, fromDraft);
      },
      clearAll: () => set({ items: [], bulkText: "" }),
    }),
    {
      name: "overtime-todo-draft",
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
);
