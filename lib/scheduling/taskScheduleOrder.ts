import type { Priority, ScheduleLayoutMode, Task } from "@/types";
import { detectTaskKind, normalizeTaskLanguage } from "@/utils/taskLanguage";

const PRIORITY_RANK: Record<Priority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/** Top-level user goal a schedulable step belongs to (usually the parent task id). */
export function getScheduleGroupId(task: Task, allTasks: Task[]): string {
  if (task.type === "microtask" && task.parentTaskId) {
    return task.parentTaskId;
  }
  return task.id;
}

function groupSchedulable(tasks: Task[], allTasks: Task[]): Map<string, Task[]> {
  const groups = new Map<string, Task[]>();
  const indexById = new Map(tasks.map((t, i) => [t.id, i]));

  for (const task of tasks) {
    const groupId = getScheduleGroupId(task, allTasks);
    if (!groups.has(groupId)) groups.set(groupId, []);
    groups.get(groupId)!.push(task);
  }

  for (const group of groups.values()) {
    group.sort((a, b) => (indexById.get(a.id) ?? 0) - (indexById.get(b.id) ?? 0));
  }

  return groups;
}

function groupPriority(tasks: Task[]): number {
  return Math.min(...tasks.map((t) => PRIORITY_RANK[t.priority]));
}

function taskKind(task: Task, allTasks: Task[]): string {
  const parent =
    task.type === "microtask" && task.parentTaskId
      ? allTasks.find((t) => t.id === task.parentTaskId)
      : task;
  const title = parent?.title ?? task.title;
  return detectTaskKind(normalizeTaskLanguage(title));
}

/** Round-robin across goals — never stack the same goal twice while others still wait. */
export function orderForSpread(tasks: Task[], allTasks: Task[]): Task[] {
  const groups = groupSchedulable(tasks, allTasks);
  const queues = [...groups.entries()]
    .sort(([, a], [, b]) => groupPriority(a) - groupPriority(b))
    .map(([, items]) => [...items]);

  const ordered: Task[] = [];
  let lastQueueIndex = -1;

  while (queues.some((q) => q.length > 0)) {
    let pickIndex = -1;

    for (let i = 0; i < queues.length; i++) {
      if (queues[i].length === 0) continue;
      if (i !== lastQueueIndex) {
        pickIndex = i;
        break;
      }
    }

    if (pickIndex === -1) {
      pickIndex = queues.findIndex((q) => q.length > 0);
    }

    ordered.push(queues[pickIndex].shift()!);
    lastQueueIndex = pickIndex;
  }

  return reduceSameKindClusters(ordered, allTasks);
}

/** Keep each goal's steps together, ordered by priority. */
export function orderForBackToBack(tasks: Task[], allTasks: Task[]): Task[] {
  const groups = groupSchedulable(tasks, allTasks);
  return [...groups.entries()]
    .sort(([, a], [, b]) => groupPriority(a) - groupPriority(b))
    .flatMap(([, items]) => items);
}

/** Avoid three study blocks in a row when another kind is waiting. */
function reduceSameKindClusters(tasks: Task[], allTasks: Task[]): Task[] {
  const result = [...tasks];
  for (let i = 2; i < result.length; i++) {
    const k0 = taskKind(result[i - 2], allTasks);
    const k1 = taskKind(result[i - 1], allTasks);
    const k2 = taskKind(result[i], allTasks);
    if (k0 === k1 && k1 === k2 && k0 !== "general") {
      const swapAt = result.findIndex((t, j) => j > i && taskKind(t, allTasks) !== k0);
      if (swapAt > i) {
        [result[i], result[swapAt]] = [result[swapAt], result[i]];
      }
    }
  }
  return result;
}

export function orderSchedulableTasks(
  tasks: Task[],
  allTasks: Task[],
  layout: ScheduleLayoutMode,
): Task[] {
  if (layout === "back_to_back") return orderForBackToBack(tasks, allTasks);
  return orderForSpread(tasks, allTasks);
}
