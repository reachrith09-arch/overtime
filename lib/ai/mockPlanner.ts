import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { AIPlanInput, AIPlanOutput, AIMilestone, Intensity } from "@/types";
import { addDaysISO } from "@/utils/date";

const CRISPR_TASKS = [
  { title: "Finalize abstract", minutes: 45, difficulty: "medium" as const, energy: "medium" as const },
  { title: "Expand literature review", minutes: 120, difficulty: "hard" as const, energy: "high" as const },
  { title: "Compare gRNA candidates", minutes: 90, difficulty: "hard" as const, energy: "high" as const },
  { title: "Create methodology figure", minutes: 75, difficulty: "medium" as const, energy: "medium" as const },
  { title: "Revise discussion section", minutes: 90, difficulty: "medium" as const, energy: "medium" as const },
  { title: "Format citations", minutes: 60, difficulty: "easy" as const, energy: "low" as const },
  { title: "Prepare final submission", minutes: 45, difficulty: "easy" as const, energy: "low" as const },
];

function intensityMultiplier(intensity: Intensity): number {
  if (intensity === "relaxed") return 1.35;
  if (intensity === "aggressive") return 0.85;
  return 1;
}

import { breakdownTaskIntoMicrotasks } from "@/lib/ai/taskBreakdown";

function splitIntoMicrotasks(title: string, minutes: number) {
  return breakdownTaskIntoMicrotasks(title, minutes);
}

function buildGenericPlan(input: AIPlanInput): AIPlanOutput {
  const daysUntil = Math.max(
    7,
    differenceInCalendarDays(parseISO(input.deadline), new Date()),
  );
  const mult = intensityMultiplier(input.intensity);
  const milestoneCount = Math.min(4, Math.max(2, Math.ceil(daysUntil / 14)));

  const milestones: AIMilestone[] = [];
  const segment = Math.floor(daysUntil / milestoneCount);

  for (let i = 0; i < milestoneCount; i++) {
    const dueDate = addDaysISO(format(new Date(), "yyyy-MM-dd"), segment * (i + 1));
    const phaseTitle =
      i === 0
        ? "Foundation & clarity"
        : i === milestoneCount - 1
          ? "Finish & polish"
          : `Build momentum — phase ${i + 1}`;

    milestones.push({
      title: phaseTitle,
      description: `Structured phase ${i + 1} with concrete, manageable steps.`,
      dueDate,
      subgoals: [
        {
          title: "Plan the work",
          description: "Break down what needs to happen in this phase.",
          tasks: [
            {
              title: `Define scope for ${phaseTitle.toLowerCase()}`,
              description: "Clarify exactly what done looks like for this phase.",
              estimatedMinutes: Math.round(30 * mult),
              difficulty: "easy",
              energyLevel: "low",
              priority: i === 0 ? "high" : "medium",
              dependencies: [],
              microtasks: splitIntoMicrotasks("scope", 30),
            },
            {
              title: `Execute core work — ${input.goalTitle.slice(0, 40)}`,
              description: "Focus on the highest-impact work for this phase.",
              estimatedMinutes: Math.round(90 * mult),
              difficulty: "medium",
              energyLevel: "medium",
              priority: "high",
              dependencies: [],
              microtasks: splitIntoMicrotasks("core work", 90),
            },
          ],
        },
        {
          title: "Review & adjust",
          description: "Check progress and refine before moving on.",
          tasks: [
            {
              title: "Review progress and update timeline",
              description: "A quick check-in keeps the plan realistic.",
              estimatedMinutes: Math.round(25 * mult),
              difficulty: "easy",
              energyLevel: "low",
              priority: "medium",
              dependencies: [],
              microtasks: [{ title: "Note what's done and what's next", estimatedMinutes: 10 }],
            },
          ],
        },
      ],
    });
  }

  const bufferDays = input.intensity === "relaxed" ? 3 : 1;
  const estimatedCompletionDate = addDaysISO(input.deadline, -bufferDays);

  return {
    projectTitle: input.goalTitle,
    summary: `A ${milestoneCount}-phase plan for "${input.goalTitle}" with realistic daily chunks (~${input.dailyAvailableMinutes} min/day). ${COPY_ENCOURAGEMENT}`,
    estimatedCompletionDate,
    milestones,
  };
}

const COPY_ENCOURAGEMENT =
  "Each step is sized to feel doable — you don't need to solve everything at once.";

function buildCrisprPlan(input: AIPlanInput): AIPlanOutput {
  const daysUntil = differenceInCalendarDays(parseISO(input.deadline), new Date());
  const perPhase = Math.max(2, Math.ceil(CRISPR_TASKS.length / 3));
  const phases = [
    { title: "Research & draft", desc: "Build the core content of your paper." },
    { title: "Analysis & figures", desc: "Strengthen evidence and visuals." },
    { title: "Final polish", desc: "Prepare for submission." },
  ];

  const milestones: AIMilestone[] = phases.map((phase, pi) => {
    const tasks = CRISPR_TASKS.slice(pi * perPhase, (pi + 1) * perPhase).map((t, ti) => ({
      title: t.title,
      description: `Important step toward your CRISPR paper submission.`,
      estimatedMinutes: Math.round(t.minutes * intensityMultiplier(input.intensity)),
      difficulty: t.difficulty,
      energyLevel: t.energy,
      priority: (ti === 0 && pi === 0 ? "urgent" : "high") as "urgent" | "high",
      dependencies: pi > 0 && ti === 0 ? ["prev-phase"] : [],
      microtasks: splitIntoMicrotasks(t.title, t.minutes),
    }));

    return {
      title: phase.title,
      description: phase.desc,
      dueDate: addDaysISO(format(new Date(), "yyyy-MM-dd"), Math.round((daysUntil / 3) * (pi + 1))),
      subgoals: [{ title: phase.title, description: phase.desc, tasks }],
    };
  });

  return {
    projectTitle: input.goalTitle || "Finish CRISPR research paper",
    summary: `Seven focused steps from abstract to submission, paced for ~${input.dailyAvailableMinutes} minutes per day. ${COPY_ENCOURAGEMENT}`,
    estimatedCompletionDate: addDaysISO(input.deadline, -2),
    milestones,
  };
}

export async function mockPlanner(input: AIPlanInput): Promise<AIPlanOutput> {
  await new Promise((r) => setTimeout(r, 800 + Math.random() * 700));

  const lower = `${input.goalTitle} ${input.description}`.toLowerCase();
  if (lower.includes("crispr") || lower.includes("research paper")) {
    return buildCrisprPlan(input);
  }

  return buildGenericPlan(input);
}

export function validateAIPlanOutput(output: unknown): output is AIPlanOutput {
  if (!output || typeof output !== "object") return false;
  const o = output as AIPlanOutput;
  return (
    typeof o.projectTitle === "string" &&
    typeof o.summary === "string" &&
    typeof o.estimatedCompletionDate === "string" &&
    Array.isArray(o.milestones)
  );
}
