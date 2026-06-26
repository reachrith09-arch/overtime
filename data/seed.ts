import { addDays, format } from "date-fns";
import type { Goal, Milestone, Project, Task, User } from "@/types";
import { generateId, nowISO, todayISO } from "@/utils/date";
import { planToEntities, scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import { mockPlanner } from "@/lib/ai/mockPlanner";

const DEMO_USER_ID = "user_demo";

async function buildCrisprSeed(userId: string): Promise<{
  project: Project;
  goal: Goal;
  milestones: Milestone[];
  tasks: Task[];
}> {
  const plan = await mockPlanner({
    goalTitle: "Finish CRISPR research paper",
    description: "Complete and submit CRISPR gene editing research paper",
    deadline: addDays(new Date(), 21).toISOString().slice(0, 10),
    dailyAvailableMinutes: 120,
    preferredWorkDays: [1, 2, 3, 4, 5],
    intensity: "balanced",
  });
  return planToEntities(plan, userId, "Research");
}

async function buildQuickProject(
  userId: string,
  title: string,
  category: string,
  days: number,
): Promise<{ project: Project; goal: Goal; milestones: Milestone[]; tasks: Task[] }> {
  const plan = await mockPlanner({
    goalTitle: title,
    description: title,
    deadline: format(addDays(new Date(), days), "yyyy-MM-dd"),
    dailyAvailableMinutes: 90,
    preferredWorkDays: [1, 2, 3, 4, 5, 6],
    intensity: "balanced",
  });
  return planToEntities(plan, userId, category);
}

export async function createSeedData(userId: string): Promise<{
  projects: Project[];
  goals: Goal[];
  milestones: Milestone[];
  tasks: Task[];
}> {
  const seeds = await Promise.all([
    buildCrisprSeed(userId),
    buildQuickProject(userId, "Study for AP Biology", "Education", 30),
    buildQuickProject(userId, "Launch GeneStart nonprofit", "Startup", 45),
    buildQuickProject(userId, "Build Overtime MVP", "Product", 14),
    buildQuickProject(userId, "Prepare college application timeline", "Education", 60),
  ]);

  const projects: Project[] = [];
  const goals: Goal[] = [];
  const milestones: Milestone[] = [];
  let tasks: Task[] = [];

  for (const seed of seeds) {
    projects.push(seed.project);
    goals.push(seed.goal);
    milestones.push(...seed.milestones);
    tasks.push(...seed.tasks);
  }

  const user: User = {
    id: userId,
    name: "Alex",
    email: "alex@demo.overtime.app",
    preferredWorkHours: { start: "09:00", end: "17:00" },
    dailyCapacityMinutes: 240,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    preferredWorkDays: [1, 2, 3, 4, 5],
    onboardingComplete: true,
  };

  tasks = scheduleTasks(tasks, {
    dailyCapacityMinutes: user.dailyCapacityMinutes,
    preferredWorkDays: user.preferredWorkDays,
    preferredWorkHours: user.preferredWorkHours,
    timezone: user.timezone,
  });

  const crisprFirstTask = tasks.find(
    (t) => t.projectId === projects[0].id && t.title.toLowerCase().includes("abstract"),
  );
  if (crisprFirstTask) {
    tasks = tasks.map((t) =>
      t.id === crisprFirstTask.id ? { ...t, status: "in_progress", updatedAt: nowISO() } : t,
    );
  }

  projects[0] = { ...projects[0], progress: 12, updatedAt: nowISO() };

  return { projects, goals, milestones, tasks };
}

export function createDemoUser(name: string, email: string): User {
  return {
    id: generateId("user"),
    name,
    email,
    preferredWorkHours: { start: "09:00", end: "17:00" },
    dailyCapacityMinutes: 240,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    preferredWorkDays: [1, 2, 3, 4, 5],
    onboardingComplete: false,
  };
}

export { DEMO_USER_ID, todayISO };
