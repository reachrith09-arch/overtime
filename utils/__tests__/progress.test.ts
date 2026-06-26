import { calculateProjectProgress } from "@/utils/progress";
import type { Task } from "@/types";

describe("calculateProjectProgress", () => {
  it("calculates percent complete", () => {
    const tasks: Task[] = [
      {
        id: "1",
        projectId: "p",
        title: "A",
        description: "",
        type: "task",
        priority: "medium",
        difficulty: "easy",
        energyLevel: "low",
        estimatedMinutes: 10,
        status: "completed",
        dependencies: [],
        tags: [],
        createdAt: "",
        updatedAt: "",
      },
      {
        id: "2",
        projectId: "p",
        title: "B",
        description: "",
        type: "task",
        priority: "medium",
        difficulty: "easy",
        energyLevel: "low",
        estimatedMinutes: 10,
        status: "not_started",
        dependencies: [],
        tags: [],
        createdAt: "",
        updatedAt: "",
      },
    ];
    expect(calculateProjectProgress(tasks)).toBe(50);
  });
});
