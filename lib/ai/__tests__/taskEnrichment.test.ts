import { enrichTaskGoal } from "@/lib/ai/taskEnrichment";

describe("taskEnrichment", () => {
  it("breaks AP chem exam prep into a study plan with resources", () => {
    const plan = enrichTaskGoal("study for my AP chem AP test");
    expect(plan.intent).toBe("ap_exam_chem");
    expect(plan.microtasks.length).toBeGreaterThanOrEqual(4);
    expect(plan.resources.some((r) => /collegeboard|khan|albert/i.test(r.url))).toBe(true);
    expect(plan.resources.some((r) => r.kind === "official")).toBe(true);
    expect(plan.estimatedMinutes).toBeGreaterThan(90);
  });

  it("drafts an email and breaks it into send-ready steps", () => {
    const plan = enrichTaskGoal("email professor about extension on lab report");
    expect(plan.intent).toBe("email");
    expect(plan.assists.some((a) => a.kind === "email")).toBe(true);
    expect(plan.assists[0]?.body).toMatch(/Subject:/);
    expect(plan.assists[0]?.body.toLowerCase()).toMatch(/professor|extension|lab/);
    expect(plan.microtasks.some((m) => /draft|send/i.test(m.title))).toBe(true);
  });

  it("creates call talking points", () => {
    const plan = enrichTaskGoal("call dentist to reschedule");
    expect(plan.intent).toBe("call");
    expect(plan.assists[0]?.kind).toBe("call_script");
    expect(plan.assists[0]?.body).toMatch(/Opening:/);
  });

  it("adds general study resources for non-AP study tasks", () => {
    const plan = enrichTaskGoal("study for biology midterm");
    expect(plan.resources.length).toBeGreaterThan(0);
    expect(plan.microtasks.length).toBeGreaterThanOrEqual(2);
  });
});
