import { scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import type { Task, UserAvailability } from "@/types";

const availability: UserAvailability = {
  dailyCapacityMinutes: 240,
  preferredWorkDays: [1, 2, 3, 4, 5],
  preferredWorkHours: { start: "09:00", end: "17:00" },
  timezone: "UTC",
};

const micro = (id: string, parentTaskId: string, minutes: number): Task => ({
  id,
  projectId: "p1",
  parentTaskId,
  title: id,
  description: "",
  type: "microtask",
  priority: "medium",
  difficulty: "medium",
  energyLevel: "medium",
  estimatedMinutes: minutes,
  status: "not_started",
  dependencies: [],
  tags: [],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
});

describe("scheduleTasks layout", () => {
  it("interleaves goals in spread mode", () => {
    const tasks = [
      micro("a1", "goal-a", 30),
      micro("a2", "goal-a", 30),
      micro("b1", "goal-b", 30),
      micro("b2", "goal-b", 30),
    ];
    const start = new Date("2026-06-26T00:00:00.000Z");
    const scheduled = scheduleTasks(tasks, availability, start, { layout: "spread" });
    const ordered = scheduled
      .filter((t) => t.scheduledStart)
      .sort((a, b) => a.scheduledStart!.localeCompare(b.scheduledStart!));
    expect(ordered.map((t) => t.parentTaskId)).toEqual(["goal-a", "goal-b", "goal-a", "goal-b"]);
  });

  it("adds gaps between goals in back-to-back mode", () => {
    const tasks = [
      micro("a1", "goal-a", 30),
      micro("a2", "goal-a", 30),
      micro("b1", "goal-b", 30),
    ];
    const start = new Date("2026-06-26T00:00:00.000Z");
    const scheduled = scheduleTasks(tasks, availability, start, {
      layout: "back_to_back",
      breakMinutes: 10,
    });
    const ordered = scheduled
      .filter((t) => t.scheduledStart)
      .sort((a, b) => a.scheduledStart!.localeCompare(b.scheduledStart!));
    expect(ordered.map((t) => t.parentTaskId)).toEqual(["goal-a", "goal-a", "goal-b"]);
    const goalAEnd = new Date(ordered[1].scheduledEnd!).getTime();
    const goalBStart = new Date(ordered[2].scheduledStart!).getTime();
    expect(goalBStart - goalAEnd).toBeGreaterThanOrEqual(10 * 60_000);
  });
});
