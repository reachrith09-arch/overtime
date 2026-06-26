import { mockPlanner, validateAIPlanOutput } from "@/lib/ai/mockPlanner";

describe("mockPlanner", () => {
  it("returns valid plan shape", async () => {
    const plan = await mockPlanner({
      goalTitle: "Finish CRISPR research paper",
      description: "Research paper submission",
      deadline: "2026-08-01",
      dailyAvailableMinutes: 120,
      preferredWorkDays: [1, 2, 3, 4, 5],
      intensity: "balanced",
    });
    expect(validateAIPlanOutput(plan)).toBe(true);
    expect(plan.milestones.length).toBeGreaterThan(0);
    expect(plan.milestones[0].subgoals[0].tasks.length).toBeGreaterThan(0);
  });

  it("includes microtasks on tasks", async () => {
    const plan = await mockPlanner({
      goalTitle: "Build Overtime MVP",
      description: "Ship v1",
      deadline: "2026-07-15",
      dailyAvailableMinutes: 180,
      preferredWorkDays: [1, 2, 3, 4, 5],
      intensity: "balanced",
    });
    const firstTask = plan.milestones[0]?.subgoals[0]?.tasks[0];
    expect(firstTask?.microtasks?.length).toBeGreaterThan(0);
  });
});
