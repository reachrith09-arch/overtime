import type { Milestone, Project, Task } from "@/types";

export function calculateProjectProgress(tasks: Task[]): number {
  const actionable = tasks.filter((t) => t.type === "task" || t.type === "microtask");
  if (actionable.length === 0) return 0;
  const completed = actionable.filter((t) => t.status === "completed").length;
  return Math.round((completed / actionable.length) * 100);
}

export function calculateMilestoneProgress(tasks: Task[], milestoneId: string): number {
  const related = tasks.filter((t) => t.milestoneId === milestoneId && t.type !== "milestone");
  if (related.length === 0) return 0;
  const completed = related.filter((t) => t.status === "completed").length;
  return Math.round((completed / related.length) * 100);
}

export function updateProjectProgress(project: Project, tasks: Task[]): Project {
  return {
    ...project,
    progress: calculateProjectProgress(tasks.filter((t) => t.projectId === project.id)),
    updatedAt: new Date().toISOString(),
  };
}

export function updateMilestonesProgress(milestones: Milestone[], tasks: Task[]): Milestone[] {
  return milestones.map((m) => ({
    ...m,
    progress: calculateMilestoneProgress(tasks, m.id),
    status:
      calculateMilestoneProgress(tasks, m.id) === 100
        ? "completed"
        : calculateMilestoneProgress(tasks, m.id) > 0
          ? "in_progress"
          : "not_started",
  }));
}

export function weeklyProductivityFromTasks(tasks: Task[]): { day: string; minutesCompleted: number }[] {
  const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const totals = new Array(7).fill(0);
  for (const task of tasks) {
    if (task.status !== "completed" || !task.updatedAt) continue;
    const d = new Date(task.updatedAt);
    totals[d.getDay()] += task.estimatedMinutes;
  }
  return days.map((day, i) => ({ day, minutesCompleted: totals[i] }));
}

export function estimatedRemainingMinutes(tasks: Task[], projectId: string): number {
  return tasks
    .filter(
      (t) =>
        t.projectId === projectId &&
        t.status !== "completed" &&
        t.status !== "skipped" &&
        (t.type === "task" || t.type === "microtask"),
    )
    .reduce((sum, t) => sum + t.estimatedMinutes, 0);
}

export function countMicrotasks(tasks: Task[], parentId: string): number {
  return tasks.filter((t) => t.parentTaskId === parentId && t.type === "microtask").length;
}
