export const APP_NAME = "Overtime";
export const APP_TAGLINE = "The OVERthinker's TIMEline.";

import type { ScheduleLayoutMode } from "@/types";

export const COPY = {
  adjustPlan: "Let's adjust the plan.",
  lighterDay: "Today can be lighter.",
  easiestStep: "Here's the easiest next step.",
  timelineUpdated: "Your timeline has been updated.",
  clearPath: "You still have a clear path.",
  welcomeBack: "Welcome back",
  goodMorning: "Good morning",
  goodAfternoon: "Good afternoon",
  goodEvening: "Good evening",
  overthinking: "Overthinking?",
  createGoal: "Create Goal",
  focusMode: "Focus",
  noProjects: "No projects yet",
  noProjectsBody: "Turn a big goal into a calm, realistic timeline. Start with one thing that matters.",
  noTasksToday: "Nothing scheduled for today",
  noTasksTodayBody: "Open the To-do tab, paste your list, and we will build a schedule for you.",
  noTimeline: "No timeline yet",
  noTimelineBody: "Create a goal and we'll build a timeline with milestones and micro-steps.",
  aiUnavailable: "AI planner is offline",
  aiUnavailableBody: "Using our built-in planner instead. Your plan will still be structured and realistic.",
  offline: "You're offline",
  offlineBody: "Your data is saved locally. Changes will sync when you're back online.",
} as const;

export const WEEKDAYS = [
  { label: "Sun", value: 0 },
  { label: "Mon", value: 1 },
  { label: "Tue", value: 2 },
  { label: "Wed", value: 3 },
  { label: "Thu", value: 4 },
  { label: "Fri", value: 5 },
  { label: "Sat", value: 6 },
] as const;

export const SCHEDULE_LAYOUT_OPTIONS: {
  value: ScheduleLayoutMode;
  label: string;
  description: string;
}[] = [
  {
    value: "spread",
    label: "Spread across my day & week",
    description: "Alternate between goals so one project does not eat your whole day.",
  },
  {
    value: "back_to_back",
    label: "Back-to-back with breaks",
    description: "Finish each goal in a focused block, with short breaks between.",
  },
];

export const INTENSITY_OPTIONS = [
  { value: "relaxed" as const, label: "Relaxed", description: "Gentle pace with extra buffer" },
  { value: "balanced" as const, label: "Balanced", description: "Steady progress without burnout" },
  { value: "aggressive" as const, label: "Aggressive", description: "Ambitious but still realistic" },
] as const;

export const OVERthink_REASONS = [
  { value: "too_many_tasks" as const, label: "Too many tasks", icon: "layers-outline" },
  { value: "unclear_next_step" as const, label: "Unclear next step", icon: "help-circle-outline" },
  { value: "deadline_stress" as const, label: "Deadline stress", icon: "time-outline" },
  { value: "no_motivation" as const, label: "No motivation", icon: "battery-dead-outline" },
  { value: "too_much_complexity" as const, label: "Too much complexity", icon: "git-network-outline" },
] as const;

export const DEFAULT_WORK_HOURS = { start: "09:00", end: "17:00" };
export const DEFAULT_DAILY_CAPACITY = 240;
export const DEFAULT_WORK_DAYS = [1, 2, 3, 4, 5];
