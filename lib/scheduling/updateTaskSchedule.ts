import { addMinutes, parseISO } from "date-fns";
import type { Task } from "@/types";
import { nowISO } from "@/utils/date";

export function computeScheduledEnd(scheduledStart: string, estimatedMinutes: number): string {
  return addMinutes(parseISO(scheduledStart), estimatedMinutes).toISOString();
}

export function patchTaskSchedule(
  task: Task,
  patch: { scheduledStart?: string; estimatedMinutes?: number },
): Task {
  const scheduledStart = patch.scheduledStart ?? task.scheduledStart;
  const estimatedMinutes = patch.estimatedMinutes ?? task.estimatedMinutes;
  const scheduledEnd =
    scheduledStart && estimatedMinutes
      ? computeScheduledEnd(scheduledStart, estimatedMinutes)
      : task.scheduledEnd;

  return {
    ...task,
    scheduledStart,
    estimatedMinutes,
    scheduledEnd,
    status: task.status === "not_started" ? "scheduled" : task.status,
    updatedAt: nowISO(),
  };
}

export function shiftTaskStart(task: Task, deltaMinutes: number): Task {
  if (!task.scheduledStart) return task;
  const start = addMinutes(parseISO(task.scheduledStart), deltaMinutes);
  return patchTaskSchedule(task, { scheduledStart: start.toISOString() });
}

export const DURATION_PRESETS = [10, 15, 20, 30, 45, 60, 90, 120] as const;

export const TIME_SHIFT_PRESETS = [
  { label: "−1 hr", minutes: -60 },
  { label: "−30 m", minutes: -30 },
  { label: "+30 m", minutes: 30 },
  { label: "+1 hr", minutes: 60 },
] as const;
