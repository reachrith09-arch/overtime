import type { Difficulty, EnergyLevel, Priority } from "@/types";
import {
  cleanTaskTitle,
  detectTaskKind,
  detectUrgency,
  normalizeTaskLanguage,
} from "@/utils/taskLanguage";

const KIND_LABELS: Record<string, string> = {
  communication: "a quick outreach",
  study: "focused study",
  writing: "writing work",
  research: "research and analysis",
  errand: "a life admin errand",
  build: "hands-on building",
  presentation: "presentation prep",
  wellness: "wellness time",
  general: "general work",
};

export function describeTaskUnderstanding(title: string): {
  kind: string;
  kindLabel: string;
  urgency: ReturnType<typeof detectUrgency>;
  summary: string;
} {
  const cleaned = cleanTaskTitle(title);
  const normalized = normalizeTaskLanguage(cleaned);
  const kind = detectTaskKind(normalized);
  const kindLabel = KIND_LABELS[kind] ?? KIND_LABELS.general;
  const urgency = detectUrgency(normalized);

  let summary = `We read "${cleaned}" as ${kindLabel}.`;
  if (urgency === "urgent") summary += " This looks time-sensitive.";
  else if (urgency === "high") summary += " We'll prioritize this.";

  return { kind, kindLabel, urgency, summary };
}

export function formatTaskMeta(
  minutes: number,
  difficulty: Difficulty,
  energyLevel: EnergyLevel,
  priority: Priority,
): string {
  return `~${minutes} min · ${difficulty} effort · ${energyLevel} energy · ${priority} priority`;
}
