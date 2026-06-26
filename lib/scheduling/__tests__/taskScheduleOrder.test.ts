import { orderForBackToBack, orderForSpread } from "@/lib/scheduling/taskScheduleOrder";
import type { Task } from "@/types";

const task = (over: Partial<Task>): Task => ({
  id: over.id ?? "t1",
  projectId: "p1",
  title: over.title ?? "Task",
  description: "",
  type: over.type ?? "microtask",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 20,
  status: "not_started",
  dependencies: [],
  tags: [],
  parentTaskId: over.parentTaskId,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...over,
});

describe("taskScheduleOrder", () => {
  it("spreads steps from different goals instead of clustering one goal", () => {
    const allTasks = [
      task({ id: "goal-a", type: "task", title: "Homework" }),
      task({ id: "goal-b", type: "task", title: "Groceries" }),
      task({ id: "a1", parentTaskId: "goal-a", title: "A1" }),
      task({ id: "a2", parentTaskId: "goal-a", title: "A2" }),
      task({ id: "b1", parentTaskId: "goal-b", title: "B1" }),
    ];
    const schedulable = allTasks.filter((t) => t.type === "microtask");
    const ordered = orderForSpread(schedulable, allTasks);
    expect(ordered.map((t) => t.id)).toEqual(["a1", "b1", "a2"]);
  });

  it("keeps each goal together in back-to-back mode", () => {
    const allTasks = [
      task({ id: "goal-a", type: "task", title: "Homework" }),
      task({ id: "goal-b", type: "task", title: "Groceries" }),
      task({ id: "a1", parentTaskId: "goal-a", title: "A1" }),
      task({ id: "a2", parentTaskId: "goal-a", title: "A2" }),
      task({ id: "b1", parentTaskId: "goal-b", title: "B1" }),
    ];
    const schedulable = allTasks.filter((t) => t.type === "microtask");
    const ordered = orderForBackToBack(schedulable, allTasks);
    expect(ordered.map((t) => t.parentTaskId)).toEqual(["goal-a", "goal-a", "goal-b"]);
  });
});
