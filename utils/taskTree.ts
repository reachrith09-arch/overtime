import type { Task } from "@/types";

export function getTaskTreeRoots(tasks: Task[]): Task[] {
  const milestones = tasks.filter((t) => t.type === "milestone");
  if (milestones.length > 0) return milestones;

  const subgoals = tasks.filter((t) => t.type === "subgoal");
  if (subgoals.length > 0) return subgoals;

  return tasks.filter((t) => (t.type === "task" || t.type === "subgoal") && !t.parentTaskId);
}

export function getTaskTreeChildren(tasks: Task[], parent: Task): Task[] {
  const direct = tasks.filter((t) => t.parentTaskId === parent.id);
  if (direct.length > 0) {
    return direct.sort((a, b) => a.title.localeCompare(b.title));
  }

  if (parent.type === "milestone") {
    return tasks
      .filter((t) => t.milestoneId === parent.id && (t.type === "subgoal" || t.type === "task"))
      .sort((a, b) => a.title.localeCompare(b.title));
  }

  return [];
}

export function getActionableTasks(tasks: Task[]): Task[] {
  return tasks.filter((t) => t.type === "task" || t.type === "subgoal" || t.type === "microtask");
}
