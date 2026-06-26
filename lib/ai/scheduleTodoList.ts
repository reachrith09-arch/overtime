import { generateTodoSchedule } from "@/lib/ai/openaiTodoScheduler";
import { planToEntities, scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import type { Goal, Milestone, Project, Task, TodoScheduleInput, UserAvailability } from "@/types";

export async function buildScheduleFromTodoList(
  input: TodoScheduleInput,
  userId: string,
  availability: UserAvailability,
): Promise<{
  project: Project;
  goal: Goal;
  milestones: Milestone[];
  tasks: Task[];
  summary: string;
}> {
  const plan = await generateTodoSchedule(input);
  const entities = planToEntities(plan, userId, "To-do");
  const scheduled = scheduleTasks(entities.tasks, availability, new Date(), {
    layout: input.layoutMode,
  });
  return {
    project: entities.project,
    goal: entities.goal,
    milestones: entities.milestones,
    tasks: scheduled,
    summary: plan.summary,
  };
}
