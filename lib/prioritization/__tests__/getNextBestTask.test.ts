import { getNextBestTask } from "@/lib/prioritization/getNextBestTask";
import type { Task } from "@/types";

const baseTask = (over: Partial<Task>): Task => ({
  id: over.id ?? "t1",
  projectId: "p1",
  title: "Task",
  description: "",
  type: "task",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 30,
  status: "not_started",
  dependencies: [],
  tags: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  ...over,
});

describe("getNextBestTask", () => {
  it("prefers in-progress tasks", () => {
    const tasks = [
      baseTask({ id: "a", status: "not_started", priority: "low" }),
      baseTask({ id: "b", status: "in_progress", priority: "medium" }),
    ];
    const result = getNextBestTask(tasks);
    expect(result?.task.id).toBe("b");
  });

  it("skips blocked tasks", () => {
    const tasks = [
      baseTask({ id: "a", status: "blocked" }),
      baseTask({ id: "b", status: "scheduled", priority: "high" }),
    ];
    const result = getNextBestTask(tasks);
    expect(result?.task.id).toBe("b");
  });

  it("returns null when no candidates", () => {
    expect(getNextBestTask([])).toBeNull();
  });
});
