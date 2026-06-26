import { groupTimelineForDay } from "@/utils/timelineGroups";
import type { Project, Task } from "@/types";

const project: Project = {
  id: "p1",
  userId: "u1",
  title: "To-do",
  description: "",
  category: "To-do",
  deadline: "2026-08-01",
  priority: "high",
  status: "active",
  progress: 0,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
};

const micro = (
  id: string,
  parentId: string,
  start: string,
  title: string,
): Task => ({
  id,
  projectId: "p1",
  parentTaskId: parentId,
  title,
  description: "",
  type: "microtask",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 30,
  status: "scheduled",
  dependencies: [],
  tags: [],
  scheduledStart: start,
  scheduledEnd: start,
  createdAt: "2026-01-01T00:00:00.000Z",
  updatedAt: "2026-01-01T00:00:00.000Z",
});

describe("groupTimelineForDay", () => {
  it("interleaves goals chronologically instead of bundling by parent", () => {
    const allTasks = [
      micro("a1", "goal-a", "2026-06-26T09:00:00.000Z", "Homework step 1"),
      micro("b1", "goal-b", "2026-06-26T09:35:00.000Z", "Groceries step 1"),
      micro("a2", "goal-a", "2026-06-26T10:10:00.000Z", "Homework step 2"),
      { id: "goal-a", projectId: "p1", title: "Homework", description: "", type: "task" as const, priority: "medium" as const, difficulty: "medium" as const, energyLevel: "medium" as const, estimatedMinutes: 60, status: "not_started" as const, dependencies: [], tags: [], createdAt: "", updatedAt: "" },
      { id: "goal-b", projectId: "p1", title: "Groceries", description: "", type: "task" as const, priority: "medium" as const, difficulty: "medium" as const, energyLevel: "medium" as const, estimatedMinutes: 30, status: "not_started" as const, dependencies: [], tags: [], createdAt: "", updatedAt: "" },
    ];
    const dayTasks = allTasks.filter((t) => t.scheduledStart?.startsWith("2026-06-26"));
    const groups = groupTimelineForDay(dayTasks, allTasks, [project]);

    expect(groups).toHaveLength(3);
    expect(groups.map((g) => g.steps[0]?.id)).toEqual(["a1", "b1", "a2"]);
    expect(groups.map((g) => g.parent?.title)).toEqual(["Homework", "Groceries", "Homework"]);
  });
});
