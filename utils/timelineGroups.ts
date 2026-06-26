import type { Project, Task } from "@/types";

export interface TimelineGroup {
  parent?: Task;
  project?: Project;
  steps: Task[];
}

/**
 * Build timeline groups in chronological order.
 * Each scheduled step is its own row so different goals interleave on the rail
 * instead of stacking every step from one goal together.
 */
export function groupTimelineForDay(
  dayTasks: Task[],
  allTasks: Task[],
  projects: Project[],
): TimelineGroup[] {
  const sorted = [...dayTasks].sort((a, b) =>
    (a.scheduledStart ?? "").localeCompare(b.scheduledStart ?? ""),
  );

  const groupedParentIds = new Set<string>();

  const groups: TimelineGroup[] = [];

  for (const task of sorted) {
    if (task.type === "task") {
      const hasMicrotasksToday = dayTasks.some(
        (t) => t.type === "microtask" && t.parentTaskId === task.id,
      );
      if (hasMicrotasksToday) continue;
    }

    const parent =
      task.type === "microtask" && task.parentTaskId
        ? allTasks.find((t) => t.id === task.parentTaskId)
        : undefined;

    if (parent) groupedParentIds.add(parent.id);

    groups.push({
      parent,
      project: projects.find((p) => p.id === task.projectId),
      steps: [task],
    });
  }

  return groups;
}

export function tasksForTimelineView(tasks: Task[], dateISO: string): Task[] {
  return tasks.filter(
    (t) =>
      t.scheduledStart?.startsWith(dateISO) &&
      (t.type === "task" || t.type === "microtask"),
  );
}
