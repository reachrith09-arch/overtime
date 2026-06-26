import { addDays, differenceInCalendarDays, format, parseISO } from "date-fns";
import type { AIPlanOutput, AITask, Priority, TodoScheduleInput } from "@/types";
import { enrichTaskGoal } from "@/lib/ai/taskEnrichment";
import { addDaysISO } from "@/utils/date";
import { cleanTaskTitle } from "@/utils/taskLanguage";
import { detectUrgency, normalizeTaskLanguage } from "@/utils/taskLanguage";

function estimatePriority(normalized: string, index: number, total: number): Priority {
  const urgency = detectUrgency(normalized);
  if (urgency === "urgent") return "urgent";
  if (urgency === "high") return "high";
  if (index < Math.ceil(total * 0.3)) return "high";
  if (index >= total - 1 && total > 3) return "low";
  return "medium";
}

function buildTaskFromItem(
  item: TodoScheduleInput["items"][number],
  index: number,
  total: number,
): AITask {
  const displayTitle = cleanTaskTitle(item.title);
  const normalized = normalizeTaskLanguage(displayTitle);
  const enriched = enrichTaskGoal(displayTitle, item.notes);
  const priority = estimatePriority(normalized, index, total);

  return {
    title: displayTitle,
    description: enriched.description,
    estimatedMinutes: enriched.estimatedMinutes,
    difficulty: enriched.difficulty,
    energyLevel: enriched.energyLevel,
    priority,
    dependencies: [],
    microtasks: enriched.microtasks,
    aiReasoning: enriched.reasoning,
    resources: enriched.resources,
    assists: enriched.assists,
  };
}

function layoutSummary(input: TodoScheduleInput, itemCount: number): string {
  if (input.layoutMode === "back_to_back") {
    return `${itemCount} tasks arranged in focused blocks with ${10}-minute breaks between goals. Each task is broken into concrete steps with study links and drafts where helpful.`;
  }
  return `${itemCount} tasks spread across your available days — we alternate between goals, attach study materials, and draft emails when needed.`;
}

export async function mockTodoScheduler(input: TodoScheduleInput): Promise<AIPlanOutput> {
  await new Promise((r) => setTimeout(r, 600 + Math.random() * 400));

  const items = input.items.filter((i) => cleanTaskTitle(i.title));
  const daysUntil = Math.max(3, differenceInCalendarDays(parseISO(input.deadline), new Date()));
  const totalMinutes = items.reduce(
    (s, item) => s + enrichTaskGoal(cleanTaskTitle(item.title), item.notes).estimatedMinutes,
    0,
  );
  const layoutLine = layoutSummary(input, items.length);

  return {
    projectTitle: `To-do · ${format(new Date(), "MMM d")}`,
    summary: `${layoutLine} About ${Math.round(totalMinutes / 60)}h of work fits into ~${input.dailyAvailableMinutes} min/day before ${input.deadline}.`,
    estimatedCompletionDate: addDaysISO(format(new Date(), "yyyy-MM-dd"), Math.max(1, daysUntil - 1)),
    milestones: [
      {
        title: "Your to-do list",
        description: layoutLine,
        dueDate: input.deadline,
        subgoals: items.map((item, index) => {
          const displayTitle = cleanTaskTitle(item.title);
          const aiTask = buildTaskFromItem(item, index, items.length);
          return {
            title: displayTitle,
            description: aiTask.description,
            tasks: [aiTask],
          };
        }),
      },
    ],
  };
}

export function validateTodoScheduleInput(input: TodoScheduleInput): string | null {
  const items = input.items.filter((i) => cleanTaskTitle(i.title));
  if (items.length === 0) return "Add at least one task.";
  if (items.length > 50) return "Try 50 tasks or fewer at a time.";
  return null;
}
