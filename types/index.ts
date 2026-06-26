export type TaskType = "milestone" | "subgoal" | "task" | "microtask";

export type TaskStatus =
  | "not_started"
  | "scheduled"
  | "in_progress"
  | "completed"
  | "skipped"
  | "blocked"
  | "postponed";

export type Priority = "low" | "medium" | "high" | "urgent";
export type EnergyLevel = "low" | "medium" | "high";
export type Difficulty = "easy" | "medium" | "hard";
export type ProjectStatus = "active" | "paused" | "completed" | "archived";
export type GoalStatus = "not_started" | "in_progress" | "completed";
export type MilestoneStatus = "not_started" | "in_progress" | "completed";
export type Intensity = "relaxed" | "balanced" | "aggressive";
export type ThemeMode = "light" | "dark" | "system";
export type TimelineView = "day" | "week" | "month";
export type OverthinkReason =
  | "too_many_tasks"
  | "unclear_next_step"
  | "deadline_stress"
  | "no_motivation"
  | "too_much_complexity";

export interface WorkHours {
  start: string;
  end: string;
}

export type AuthProvider = "guest" | "email" | "apple";

export interface User {
  id: string;
  name: string;
  email: string;
  preferredWorkHours: WorkHours;
  dailyCapacityMinutes: number;
  timezone: string;
  preferredWorkDays: number[];
  onboardingComplete: boolean;
  /** Local-only profile until user creates a cloud account */
  isGuest?: boolean;
  authProvider?: AuthProvider;
}

export interface Project {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: string;
  deadline: string;
  priority: Priority;
  status: ProjectStatus;
  progress: number;
  aiSummary?: string;
  estimatedCompletionDate?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Goal {
  id: string;
  projectId: string;
  title: string;
  description: string;
  deadline: string;
  status: GoalStatus;
  progress: number;
}

export interface Milestone {
  id: string;
  goalId: string;
  projectId: string;
  title: string;
  description: string;
  order: number;
  dueDate: string;
  status: MilestoneStatus;
  progress: number;
}

export interface Task {
  id: string;
  projectId: string;
  milestoneId?: string;
  parentTaskId?: string;
  title: string;
  description: string;
  type: TaskType;
  priority: Priority;
  difficulty: Difficulty;
  energyLevel: EnergyLevel;
  estimatedMinutes: number;
  scheduledStart?: string;
  scheduledEnd?: string;
  deadline?: string;
  status: TaskStatus;
  dependencies: string[];
  tags: string[];
  aiReasoning?: string;
  resources?: TaskResource[];
  assists?: TaskAssist[];
  createdAt: string;
  updatedAt: string;
}

export type TaskResourceKind = "official" | "video" | "practice" | "article" | "tool" | "other";

export interface TaskResource {
  title: string;
  url: string;
  kind: TaskResourceKind;
  description?: string;
}

export type TaskAssistKind = "email" | "message" | "call_script" | "checklist";

export interface TaskAssist {
  kind: TaskAssistKind;
  title: string;
  body: string;
}

export interface NextBestTaskResult {
  task: Task;
  reasoning: string;
  score: number;
}

export interface RescheduleResult {
  tasks: Task[];
  explanation: string;
  projectedCompletionDate: string;
}

export interface OverthinkPlan {
  nextAction: string;
  tinySteps: string[];
  fiveMinuteVersion: string;
  calmingExplanation: string;
  hiddenTaskIds: string[];
}

export interface UserAvailability {
  dailyCapacityMinutes: number;
  preferredWorkDays: number[];
  preferredWorkHours: WorkHours;
  timezone: string;
}

/** How tasks land on the timeline after building a schedule. */
export type ScheduleLayoutMode = "spread" | "back_to_back";

export interface ScheduleOptions {
  layout?: ScheduleLayoutMode;
  /** Minutes inserted between focus blocks in back-to-back mode. */
  breakMinutes?: number;
  /** Max continuous focus before a break in back-to-back mode. */
  maxFocusBlockMinutes?: number;
}

export interface AIPlanInput {
  goalTitle: string;
  description: string;
  deadline: string;
  dailyAvailableMinutes: number;
  preferredWorkDays: number[];
  intensity: Intensity;
}

export interface AIMicrotask {
  title: string;
  estimatedMinutes: number;
  description?: string;
}

export interface AITask {
  title: string;
  description: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  energyLevel: EnergyLevel;
  priority: Priority;
  dependencies: string[];
  microtasks: AIMicrotask[];
  aiReasoning?: string;
  resources?: TaskResource[];
  assists?: TaskAssist[];
}

export interface AISubgoal {
  title: string;
  description: string;
  tasks: AITask[];
}

export interface AIMilestone {
  title: string;
  description: string;
  dueDate: string;
  subgoals: AISubgoal[];
}

export interface AIPlanOutput {
  projectTitle: string;
  summary: string;
  estimatedCompletionDate: string;
  milestones: AIMilestone[];
}

export interface AppSettings {
  theme: ThemeMode;
  notificationsEnabled: boolean;
  dailyPlanningReminder: boolean;
  calendarSyncEnabled: boolean;
  aiEnabled: boolean;
  reduceMotion: boolean;
  highContrast: boolean;
}

export interface TodoDraftItem {
  id: string;
  title: string;
  notes?: string;
}

export interface TodoScheduleInput {
  items: { title: string; notes?: string }[];
  deadline: string;
  dailyAvailableMinutes: number;
  preferredWorkDays: number[];
  intensity: Intensity;
  layoutMode: ScheduleLayoutMode;
}

export interface WeeklyProductivity {
  day: string;
  minutesCompleted: number;
}
