import { addDays, format, parseISO, setHours, setMinutes } from "date-fns";
import type { AIPlanOutput } from "@/types";
import type { Goal, Milestone, Project, Task } from "@/types";
import { generateId, nowISO, parseTimeToMinutes, isWorkDay } from "@/utils/date";
import type { ScheduleOptions, UserAvailability } from "@/types";
import { getScheduleGroupId, orderSchedulableTasks } from "@/lib/scheduling/taskScheduleOrder";

const DEFAULT_SCHEDULE_OPTIONS: Required<ScheduleOptions> = {
  layout: "spread",
  breakMinutes: 10,
  maxFocusBlockMinutes: 75,
};

const SPREAD_CONTEXT_SWITCH_MINUTES = 5;

export function planToEntities(
  plan: AIPlanOutput,
  userId: string,
  category = "General",
): {
  project: Project;
  goal: Goal;
  milestones: Milestone[];
  tasks: Task[];
} {
  const projectId = generateId("proj");
  const goalId = generateId("goal");
  const now = nowISO();
  const deadline =
    plan.milestones[plan.milestones.length - 1]?.dueDate ?? plan.estimatedCompletionDate;

  const project: Project = {
    id: projectId,
    userId,
    title: plan.projectTitle,
    description: plan.summary,
    category,
    deadline,
    priority: "high",
    status: "active",
    progress: 0,
    aiSummary: plan.summary,
    estimatedCompletionDate: plan.estimatedCompletionDate,
    createdAt: now,
    updatedAt: now,
  };

  const goal: Goal = {
    id: goalId,
    projectId,
    title: plan.projectTitle,
    description: plan.summary,
    deadline,
    status: "not_started",
    progress: 0,
  };

  const milestones: Milestone[] = [];
  const tasks: Task[] = [];
  const taskIdMap = new Map<string, string>();

  plan.milestones.forEach((ms, mi) => {
    const milestoneId = generateId("ms");
    milestones.push({
      id: milestoneId,
      goalId,
      projectId,
      title: ms.title,
      description: ms.description,
      order: mi,
      dueDate: ms.dueDate,
      status: "not_started",
      progress: 0,
    });

    tasks.push({
      id: milestoneId,
      projectId,
      milestoneId,
      title: ms.title,
      description: ms.description,
      type: "milestone",
      priority: "high",
      difficulty: "medium",
      energyLevel: "medium",
      estimatedMinutes: 0,
      deadline: ms.dueDate,
      status: "not_started",
      dependencies: [],
      tags: ["milestone"],
      createdAt: now,
      updatedAt: now,
    });

    ms.subgoals.forEach((sg) => {
      const subgoalId = generateId("sg");
      tasks.push({
        id: subgoalId,
        projectId,
        milestoneId,
        title: sg.title,
        description: sg.description,
        type: "subgoal",
        priority: "medium",
        difficulty: "medium",
        energyLevel: "medium",
        estimatedMinutes: sg.tasks.reduce((s, t) => s + t.estimatedMinutes, 0),
        status: "not_started",
        dependencies: [],
        tags: ["subgoal"],
        createdAt: now,
        updatedAt: now,
      });

      sg.tasks.forEach((t, ti) => {
        const taskId = generateId("task");
        taskIdMap.set(`${mi}-${sg.title}-${ti}`, taskId);
        const deps = t.dependencies
          .map((d) => taskIdMap.get(d) ?? d)
          .filter(Boolean) as string[];

        tasks.push({
          id: taskId,
          projectId,
          milestoneId,
          parentTaskId: subgoalId,
          title: t.title,
          description: t.description,
          type: "task",
          priority: t.priority,
          difficulty: t.difficulty,
          energyLevel: t.energyLevel,
          estimatedMinutes: t.estimatedMinutes,
          status: "not_started",
          dependencies: deps,
          tags: [],
          aiReasoning: t.aiReasoning ?? "Sized to feel doable in one focused session.",
          resources: t.resources,
          assists: t.assists,
          createdAt: now,
          updatedAt: now,
        });

        t.microtasks.forEach((mt) => {
          tasks.push({
            id: generateId("micro"),
            projectId,
            milestoneId,
            parentTaskId: taskId,
            title: mt.title,
            description: mt.description ?? "",
            type: "microtask",
            priority: t.priority,
            difficulty: "easy",
            energyLevel: "low",
            estimatedMinutes: mt.estimatedMinutes,
            status: "not_started",
            dependencies: [],
            tags: ["microtask"],
            createdAt: now,
            updatedAt: now,
          });
        });
      });
    });
  });

  return { project, goal, milestones, tasks };
}

export function scheduleTasks(
  tasks: Task[],
  availability: UserAvailability,
  startDate = new Date(),
  options: ScheduleOptions = {},
): Task[] {
  const layout = options.layout ?? DEFAULT_SCHEDULE_OPTIONS.layout;
  const breakMinutes = options.breakMinutes ?? DEFAULT_SCHEDULE_OPTIONS.breakMinutes;
  const maxFocusBlockMinutes =
    options.maxFocusBlockMinutes ?? DEFAULT_SCHEDULE_OPTIONS.maxFocusBlockMinutes;

  const workStart = parseTimeToMinutes(availability.preferredWorkHours.start);
  let cursor = new Date(startDate);
  cursor.setHours(0, 0, 0, 0);

  const parentIdsWithMicrotasks = new Set(
    tasks
      .filter((t) => t.type === "microtask" && t.parentTaskId)
      .map((t) => t.parentTaskId as string),
  );

  const schedulable = tasks.filter((t) => {
    if (t.type === "microtask") return true;
    if (t.type === "task" && !parentIdsWithMicrotasks.has(t.id)) return true;
    return false;
  });
  const scheduled = [...tasks];
  let dailyUsed = 0;
  let focusSinceBreak = 0;
  let lastGroupId: string | undefined;

  const insertBreak = (minutes: number) => {
    dailyUsed += minutes;
    focusSinceBreak = 0;
  };

  const findSlot = (): Date => {
    while (!isWorkDay(cursor, availability.preferredWorkDays)) {
      cursor = addDays(cursor, 1);
      dailyUsed = 0;
      focusSinceBreak = 0;
      lastGroupId = undefined;
    }
    if (dailyUsed + 30 > availability.dailyCapacityMinutes) {
      cursor = addDays(cursor, 1);
      dailyUsed = 0;
      focusSinceBreak = 0;
      lastGroupId = undefined;
      return findSlot();
    }
    const startMin = workStart + dailyUsed;
    const h = Math.floor(startMin / 60);
    const m = startMin % 60;
    return setMinutes(setHours(new Date(cursor), h), m);
  };

  const ordered = orderSchedulableTasks(schedulable, tasks, layout);

  for (const task of ordered) {
    if (task.status === "completed") continue;
    const depsDone = task.dependencies.every((depId) => {
      const dep = scheduled.find((t) => t.id === depId);
      return !dep || dep.status === "completed";
    });
    if (!depsDone && task.dependencies.length > 0) {
      const idx = scheduled.findIndex((t) => t.id === task.id);
      if (idx >= 0) {
        scheduled[idx] = { ...task, status: "blocked" };
      }
      continue;
    }

    const groupId = getScheduleGroupId(task, tasks);

    if (layout === "back_to_back") {
      if (lastGroupId && lastGroupId !== groupId) {
        insertBreak(breakMinutes);
      } else if (focusSinceBreak >= maxFocusBlockMinutes) {
        insertBreak(breakMinutes);
      }
    } else if (lastGroupId && lastGroupId !== groupId) {
      insertBreak(SPREAD_CONTEXT_SWITCH_MINUTES);
    }

    const slot = findSlot();
    const end = new Date(slot.getTime() + task.estimatedMinutes * 60_000);
    dailyUsed += task.estimatedMinutes;
    focusSinceBreak += task.estimatedMinutes;
    lastGroupId = groupId;

    const idx = scheduled.findIndex((t) => t.id === task.id);
    if (idx >= 0) {
      scheduled[idx] = {
        ...task,
        scheduledStart: slot.toISOString(),
        scheduledEnd: end.toISOString(),
        status: task.status === "not_started" ? "scheduled" : task.status,
      };
    }
  }

  return scheduled;
}

export function rescheduleTimeline(
  tasks: Task[],
  missedTaskId: string,
  availability: UserAvailability,
): { tasks: Task[]; explanation: string; projectedCompletionDate: string } {
  const missed = tasks.find((t) => t.id === missedTaskId);
  if (!missed) {
    return {
      tasks,
      explanation: COPY.clearPath,
      projectedCompletionDate: format(new Date(), "yyyy-MM-dd"),
    };
  }

  let updated = tasks.map((t) =>
    t.id === missedTaskId
      ? { ...t, status: "postponed" as const, scheduledStart: undefined, scheduledEnd: undefined }
      : t,
  );

  const dependents = updated.filter((t) => t.dependencies.includes(missedTaskId));
  for (const dep of dependents) {
    updated = updated.map((t) =>
      t.id === dep.id ? { ...t, status: "blocked" as const, scheduledStart: undefined, scheduledEnd: undefined } : t,
    );
  }

  const toReschedule = updated.filter(
    (t) =>
      (t.id === missedTaskId || t.dependencies.includes(missedTaskId)) &&
      t.status !== "completed" &&
      (t.type === "task" || t.type === "microtask"),
  );

  const others = updated.filter((t) => !toReschedule.some((r) => r.id === t.id));
  const rescheduled = scheduleTasks(
    toReschedule.map((t) => ({ ...t, status: "not_started" as const })),
    availability,
    addDays(new Date(), 1),
  );

  const merged = [...others, ...rescheduled];
  const lastEnd = rescheduled
    .map((t) => t.scheduledEnd)
    .filter(Boolean)
    .sort()
    .pop();

  return {
    tasks: merged,
    explanation: `${COPY.adjustPlan} "${missed.title}" moves to your next open slot. Dependent tasks follow automatically.`,
    projectedCompletionDate: lastEnd
      ? format(parseISO(lastEnd), "yyyy-MM-dd")
      : format(addDays(new Date(), 7), "yyyy-MM-dd"),
  };
}

const COPY = {
  clearPath: "You still have a clear path.",
  adjustPlan: "Let's adjust the plan.",
};
