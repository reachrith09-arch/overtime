import { breakdownTaskIntoMicrotasks, estimateMinutesFromText, isGenericMicrotaskTitle } from "@/lib/ai/taskBreakdown";
import { normalizeTaskLanguage, detectUrgency } from "@/utils/taskLanguage";

describe("taskBreakdown", () => {
  it("breaks analysis tasks into real goals", () => {
    const steps = breakdownTaskIntoMicrotasks("Met analysis", 45);
    expect(steps.length).toBeGreaterThanOrEqual(2);
    expect(steps.some((s) => /data|gather|run|conclusion/i.test(s.title))).toBe(true);
    expect(steps.every((s) => !isGenericMicrotaskTitle(s.title))).toBe(true);
    expect(steps.every((s) => !/^Start:/i.test(s.title))).toBe(true);
  });

  it("breaks writing tasks into draft goals", () => {
    const steps = breakdownTaskIntoMicrotasks("finalize abstract", 60);
    expect(steps.some((s) => /outline|draft|revise|thesis/i.test(s.title))).toBe(true);
  });

  it("keeps short tasks as one step", () => {
    const steps = breakdownTaskIntoMicrotasks("text mom", 15);
    expect(steps).toHaveLength(1);
    expect(steps[0]?.title).toBe("Text mom");
  });

  it("detects generic legacy titles", () => {
    expect(isGenericMicrotaskTitle("Start: Met analysis")).toBe(true);
    expect(isGenericMicrotaskTitle("Gather met data")).toBe(false);
  });
});

describe("taskLanguage", () => {
  it("normalizes slang for planning", () => {
    expect(normalizeTaskLanguage("gotta finish hw tmrw asap")).toMatch(/homework/);
    expect(normalizeTaskLanguage("tryna cram for chem final")).toMatch(/trying to/);
  });

  it("detects urgency from casual phrasing", () => {
    expect(detectUrgency(normalizeTaskLanguage("finish essay rn"))).toBe("urgent");
  });

  it("estimates from slang titles", () => {
    expect(estimateMinutesFromText("gotta write essay")).toBeGreaterThanOrEqual(45);
  });
});
