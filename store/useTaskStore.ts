import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Task, TaskStatus } from "@/types";
import { nowISO } from "@/utils/date";
import { generateId } from "@/utils/date";
import { rescheduleTimeline } from "@/lib/scheduling/rescheduleTimeline";
import { patchTaskSchedule } from "@/lib/scheduling/updateTaskSchedule";
import type { UserAvailability } from "@/types";
import { calculateProjectProgress } from "@/utils/progress";
import { useProjectStore } from "@/store/useProjectStore";

interface TaskState {
  tasks: Task[];
  focusTaskId: string | null;
  setTasks: (tasks: Task[]) => void;
  addTasks: (tasks: Task[]) => void;
  addTask: (task: Omit<Task, "id" | "createdAt" | "updatedAt">) => Task;
  updateTask: (id: string, patch: Partial<Task>) => void;
  completeTask: (id: string) => void;
  toggleTaskComplete: (id: string) => void;
  postponeTask: (id: string, availability: UserAvailability) => string;
  updateTaskSchedule: (
    id: string,
    patch: { scheduledStart?: string; estimatedMinutes?: number },
  ) => void;
  getTask: (id: string) => Task | undefined;
  getTasksByProject: (projectId: string) => Task[];
  getTasksForDate: (dateISO: string) => Task[];
  setFocusTask: (id: string | null) => void;
  removeTasksForProject: (projectId: string) => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      focusTaskId: null,
      setTasks: (tasks) => set({ tasks }),
      addTasks: (tasks) => set((s) => ({ tasks: [...s.tasks, ...tasks] })),
      addTask: (partial) => {
        const task: Task = {
          ...partial,
          id: generateId("task"),
          createdAt: nowISO(),
          updatedAt: nowISO(),
        };
        set((s) => ({ tasks: [...s.tasks, task] }));
        return task;
      },
      updateTask: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, ...patch, updatedAt: nowISO() } : t,
          ),
        })),
      completeTask: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task || task.status === "completed") return;
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, status: "completed" as TaskStatus, updatedAt: nowISO() } : t,
          ),
        }));
        const projectTasks = get().tasks.filter((t) => t.projectId === task.projectId);
        const progress = calculateProjectProgress(
          projectTasks.map((t) => (t.id === id ? { ...t, status: "completed" as TaskStatus } : t)),
        );
        useProjectStore.getState().updateProject(task.projectId, { progress });
      },
      toggleTaskComplete: (id) => {
        const task = get().tasks.find((t) => t.id === id);
        if (!task) return;
        const completing = task.status !== "completed";
        const nextStatus: TaskStatus = completing
          ? "completed"
          : task.scheduledStart
            ? "scheduled"
            : "not_started";
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, status: nextStatus, updatedAt: nowISO() } : t,
          ),
        }));
        const projectTasks = get().tasks.filter((t) => t.projectId === task.projectId);
        const progress = calculateProjectProgress(
          projectTasks.map((t) => (t.id === id ? { ...t, status: nextStatus } : t)),
        );
        useProjectStore.getState().updateProject(task.projectId, { progress });
      },
      postponeTask: (id, availability) => {
        const result = rescheduleTimeline(get().tasks, id, availability);
        set({ tasks: result.tasks });
        return result.explanation;
      },
      updateTaskSchedule: (id, patch) =>
        set((s) => ({
          tasks: s.tasks.map((t) => (t.id === id ? patchTaskSchedule(t, patch) : t)),
        })),
      getTask: (id) => get().tasks.find((t) => t.id === id),
      getTasksByProject: (projectId) => get().tasks.filter((t) => t.projectId === projectId),
      getTasksForDate: (dateISO) =>
        get().tasks.filter((t) => {
          if (!t.scheduledStart) return false;
          return t.scheduledStart.startsWith(dateISO);
        }),
      setFocusTask: (focusTaskId) => set({ focusTaskId }),
      removeTasksForProject: (projectId) =>
        set((s) => ({ tasks: s.tasks.filter((t) => t.projectId !== projectId) })),
    }),
    {
      name: "overtime-tasks",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);
