import { rescheduleTimeline } from "@/lib/scheduling/rescheduleTimeline";
import type { Task, UserAvailability } from "@/types";

const availability: UserAvailability = {
  dailyCapacityMinutes: 240,
  preferredWorkDays: [1, 2, 3, 4, 5],
  preferredWorkHours: { start: "09:00", end: "17:00" },
  timezone: "UTC",
};

const task = (over: Partial<Task>): Task => ({
  id: over.id ?? "t1",
  projectId: "p1",
  title: over.title ?? "Task",
  description: "",
  type: "task",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: 30,
  status: "scheduled",
  dependencies: [],
  tags: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  scheduledStart: new Date().toISOString(),
  scheduledEnd: new Date(Date.now() + 30 * 60_000).toISOString(),
  ...over,
});

describe("rescheduleTimeline", () => {
  it("postpones missed task and returns explanation", () => {
    const tasks = [task({ id: "missed", title: "Write abstract" })];
    const result = rescheduleTimeline(tasks, "missed", availability);
    expect(result.explanation).toContain("Write abstract");
    expect(result.tasks.find((t) => t.id === "missed")?.status).toBe("scheduled");
  });

  it("preserves completed tasks", () => {
    const tasks = [
      task({ id: "done", status: "completed" }),
      task({ id: "missed", title: "Next step" }),
    ];
    const result = rescheduleTimeline(tasks, "missed", availability);
    expect(result.tasks.find((t) => t.id === "done")?.status).toBe("completed");
  });
});
