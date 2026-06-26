import { patchTaskSchedule, computeScheduledEnd } from "@/lib/scheduling/updateTaskSchedule";
import type { Task } from "@/types";

const baseTask: Task = {
  id: "t1",
  projectId: "p1",
  title: "Test",
  description: "",
  type: "microtask",
  priority: "medium",
  difficulty: "easy",
  energyLevel: "low",
  estimatedMinutes: 30,
  scheduledStart: "2026-06-26T11:30:00.000Z",
  scheduledEnd: "2026-06-26T12:00:00.000Z",
  status: "scheduled",
  dependencies: [],
  tags: [],
  createdAt: "",
  updatedAt: "",
};

describe("updateTaskSchedule", () => {
  it("updates duration and end time", () => {
    const updated = patchTaskSchedule(baseTask, { estimatedMinutes: 45 });
    expect(updated.estimatedMinutes).toBe(45);
    expect(updated.scheduledEnd).toBe(computeScheduledEnd(baseTask.scheduledStart!, 45));
  });
});
