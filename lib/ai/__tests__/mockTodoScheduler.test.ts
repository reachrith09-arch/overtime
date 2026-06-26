import { mockTodoScheduler, validateTodoScheduleInput } from "@/lib/ai/mockTodoScheduler";
import { validateAIPlanOutput } from "@/lib/ai/mockPlanner";

describe("mockTodoScheduler", () => {
  it("schedules a list of tasks into valid plan shape", async () => {
    const plan = await mockTodoScheduler({
      items: [
        { title: "Email professor" },
        { title: "Finish CRISPR research paper draft" },
        { title: "Buy groceries" },
      ],
      deadline: "2026-08-01",
      dailyAvailableMinutes: 120,
      preferredWorkDays: [1, 2, 3, 4, 5],
      intensity: "balanced",
      layoutMode: "spread",
    });
    expect(validateAIPlanOutput(plan)).toBe(true);
    expect(plan.milestones[0].subgoals).toHaveLength(3);
    expect(plan.milestones[0].subgoals[0].tasks).toHaveLength(1);
  });

  it("validates empty input", () => {
    expect(
      validateTodoScheduleInput({
        items: [],
        deadline: "2026-08-01",
        dailyAvailableMinutes: 120,
        preferredWorkDays: [1, 2, 3, 4, 5],
        intensity: "balanced",
        layoutMode: "spread",
      }),
    ).toBeTruthy();
  });
});
