import AsyncStorage from "@react-native-async-storage/async-storage";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Goal, Milestone, Project } from "@/types";
import { nowISO } from "@/utils/date";
import { generateId } from "@/utils/date";

interface ProjectState {
  projects: Project[];
  goals: Goal[];
  milestones: Milestone[];
  addProject: (project: Project, goal: Goal, milestones: Milestone[]) => void;
  updateProject: (id: string, patch: Partial<Project>) => void;
  removeProject: (id: string) => void;
  getProject: (id: string) => Project | undefined;
  getProjectsByUser: (userId: string) => Project[];
  getMilestonesForProject: (projectId: string) => Milestone[];
  getGoalForProject: (projectId: string) => Goal | undefined;
  setProjects: (projects: Project[], goals: Goal[], milestones: Milestone[]) => void;
}

export const useProjectStore = create<ProjectState>()(
  persist(
    (set, get) => ({
      projects: [],
      goals: [],
      milestones: [],
      addProject: (project, goal, milestones) =>
        set((s) => ({
          projects: [project, ...s.projects],
          goals: [goal, ...s.goals],
          milestones: [...milestones, ...s.milestones],
        })),
      updateProject: (id, patch) =>
        set((s) => ({
          projects: s.projects.map((p) =>
            p.id === id ? { ...p, ...patch, updatedAt: nowISO() } : p,
          ),
        })),
      removeProject: (id) =>
        set((s) => ({
          projects: s.projects.filter((p) => p.id !== id),
          goals: s.goals.filter((g) => g.projectId !== id),
          milestones: s.milestones.filter((m) => m.projectId !== id),
        })),
      getProject: (id) => get().projects.find((p) => p.id === id),
      getProjectsByUser: (userId) => get().projects.filter((p) => p.userId === userId),
      getMilestonesForProject: (projectId) =>
        get().milestones.filter((m) => m.projectId === projectId).sort((a, b) => a.order - b.order),
      getGoalForProject: (projectId) => get().goals.find((g) => g.projectId === projectId),
      setProjects: (projects, goals, milestones) => set({ projects, goals, milestones }),
    }),
    {
      name: "overtime-projects",
      storage: createJSONStorage(() => AsyncStorage),
    },
  ),
);

export function createBlankProject(userId: string, title: string): Project {
  const now = nowISO();
  return {
    id: generateId("proj"),
    userId,
    title,
    description: "",
    category: "General",
    deadline: "",
    priority: "medium",
    status: "active",
    progress: 0,
    createdAt: now,
    updatedAt: now,
  };
}
