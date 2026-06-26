import { differenceInCalendarDays, parseISO } from "date-fns";
import type { NextBestTaskResult, Task } from "@/types";

const PRIORITY_SCORE: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};

const ENERGY_SCORE: Record<string, number> = {
  low: 1,
  medium: 2,
  high: 3,
};

export function getNextBestTask(tasks: Task[], now = new Date()): NextBestTaskResult | null {
  const candidates = tasks.filter(
    (t) =>
      (t.type === "task" || t.type === "microtask") &&
      t.status !== "completed" &&
      t.status !== "skipped" &&
      t.status !== "blocked",
  );

  if (candidates.length === 0) return null;

  let best: Task | null = null;
  let bestScore = -Infinity;
  let bestReason = "";

  for (const task of candidates) {
    let score = 0;
    const reasons: string[] = [];

    score += PRIORITY_SCORE[task.priority] * 25;
    if (task.priority === "urgent") reasons.push("marked urgent");

    if (task.deadline) {
      const days = differenceInCalendarDays(parseISO(task.deadline), now);
      if (days <= 0) {
        score += 40;
        reasons.push("due today or overdue");
      } else if (days <= 3) {
        score += 30;
        reasons.push("deadline is soon");
      } else if (days <= 7) {
        score += 15;
      }
    }

    if (task.scheduledStart) {
      const sched = parseISO(task.scheduledStart);
      const diffHours = (sched.getTime() - now.getTime()) / 3_600_000;
      if (diffHours >= -2 && diffHours <= 4) {
        score += 20;
        reasons.push("scheduled for now");
      }
    }

    if (task.dependencies.length > 0) {
      const depsReady = task.dependencies.every((depId) => {
        const dep = tasks.find((t) => t.id === depId);
        return dep?.status === "completed";
      });
      if (depsReady) {
        score += 15;
        reasons.push("dependencies are complete");
      } else {
        score -= 50;
      }
    } else {
      score += 5;
    }

    if (task.status === "in_progress") {
      score += 35;
      reasons.push("already in progress");
    }

    if (task.estimatedMinutes <= 30) {
      score += 10;
      reasons.push("quick win");
    }

    score += (4 - ENERGY_SCORE[task.energyLevel]) * 3;

    if (task.type === "microtask") score += 8;

    if (score > bestScore) {
      bestScore = score;
      best = task;
      bestReason =
        reasons.length > 0
          ? `This is your best next step because ${reasons.slice(0, 2).join(" and ")}.`
          : "This task is ready and moves your project forward.";
    }
  }

  if (!best) return null;
  return { task: best, reasoning: bestReason, score: bestScore };
}

export function generateOverthinkPlan(
  reason: string,
  tasks: Task[],
): {
  nextAction: string;
  tinySteps: string[];
  fiveMinuteVersion: string;
  calmingExplanation: string;
  hiddenTaskIds: string[];
} {
  const next = getNextBestTask(tasks);
  const pending = tasks.filter(
    (t) => (t.type === "task" || t.type === "microtask") && t.status !== "completed",
  );

  const hiddenTaskIds = pending
    .filter((t) => t.id !== next?.task.id)
    .slice(3)
    .map((t) => t.id);

  const action =
    next?.task.title ??
    "Take one deep breath and write down the single smallest step you can do in five minutes.";

  const explanations: Record<string, string> = {
    too_many_tasks:
      "Right now, you do not need to solve the whole project. Focus on one small action — the rest can wait.",
    unclear_next_step:
      "Clarity comes from starting, not from having every answer. One step at a time is enough.",
    deadline_stress:
      "The deadline is real, but panic won't help. Let's shrink today to something you can actually finish.",
    no_motivation:
      "Motivation often follows action. A tiny start counts — you don't need to feel ready first.",
    too_much_complexity:
      "Complex projects are just many simple steps in disguise. We'll hide the noise and show you one path.",
  };

  return {
    nextAction: action,
    tinySteps: [
      `Open what you need for: ${action.slice(0, 50)}`,
      "Set a timer for 10 minutes",
      "Do only the first tiny piece — nothing more",
    ],
    fiveMinuteVersion: `Spend 5 minutes on: ${action.toLowerCase().slice(0, 60)}`,
    calmingExplanation: explanations[reason] ?? explanations.unclear_next_step,
    hiddenTaskIds,
  };
}
