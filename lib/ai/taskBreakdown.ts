import type { AIMicrotask } from "@/types";
import { cleanTaskTitle, detectTaskKind, normalizeTaskLanguage } from "@/utils/taskLanguage";

function distributeMinutes(total: number, count: number): number[] {
  const base = Math.floor(total / count);
  const remainder = total - base * count;
  return Array.from({ length: count }, (_, i) => base + (i < remainder ? 1 : 0));
}

function capitalize(s: string): string {
  if (!s) return s;
  return s.charAt(0).toUpperCase() + s.slice(1);
}

/** Strip filler verbs to get the core topic: "finish met analysis" → "met analysis" */
function coreTopic(title: string): string {
  return title
    .replace(/^(finish|complete|do|start|work on|prep for|prepare for|make|build|write|run)\s+/i, "")
    .trim() || title;
}

/**
 * Generate concrete goal titles — each step is an outcome, not "Start/Continue/Finish".
 */
function goalsForTitle(rawTitle: string): string[] {
  const title = cleanTaskTitle(rawTitle);
  const norm = normalizeTaskLanguage(title).toLowerCase();
  const topic = coreTopic(title);
  const kind = detectTaskKind(norm);

  if (/\b(analysis|analyze|analytics)\b/.test(norm)) {
    return [
      `Define what success looks like for ${topic}`,
      `Gather data and inputs for ${topic}`,
      `Run ${topic} and check results`,
      `Write up ${topic} conclusions`,
    ];
  }

  if (/\b(research|literature|paper|study)\b/.test(norm) && !/\bhomework\b/.test(norm)) {
    return [
      `Find sources for ${topic}`,
      `Read and annotate key material`,
      `Extract main findings for ${topic}`,
      `Draft notes or summary`,
    ];
  }

  if (/\b(write|draft|essay|abstract|report)\b/.test(norm)) {
    return [
      `Clarify thesis or main point for ${topic}`,
      `Outline sections and key arguments`,
      `Write first draft of ${topic}`,
      `Revise and tighten ${topic}`,
    ];
  }

  if (/\b(presentation|slides|deck|present)\b/.test(norm)) {
    return [
      `Define audience and goal for ${topic}`,
      `Outline slide flow`,
      `Build slide content`,
      `Rehearse ${topic}`,
    ];
  }

  if (/\b(code|build|implement|debug|fix|app|feature)\b/.test(norm)) {
    return [
      `Clarify requirements for ${topic}`,
      `Implement core ${topic} functionality`,
      `Test and fix issues`,
      `Polish and document ${topic}`,
    ];
  }

  if (/\b(study|exam|quiz|homework|hw|cram)\b/.test(norm)) {
    return [
      `Review notes for ${topic}`,
      `Practice problems or flashcards`,
      `Identify weak spots in ${topic}`,
      `Do a final self-check`,
    ];
  }

  if (/\b(call|email|text|message|contact|meet|interview)\b/.test(norm)) {
    return [
      `List what you need from ${topic}`,
      `Prepare talking points`,
      `Complete ${topic}`,
    ];
  }

  if (/\b(clean|organize|buy|grocery|errand|laundry|pick up)\b/.test(norm)) {
    return [
      `List what ${topic} requires`,
      `Complete ${topic}`,
      `Put everything away / confirm done`,
    ];
  }

  if (kind === "wellness") {
    return [`Warm up for ${topic}`, `Main ${topic} session`, `Cool down and log progress`];
  }

  // Default: outcome-based phases tied to the actual task name
  return [
    `Clarify what "done" means for ${topic}`,
    `Do the core work on ${topic}`,
    `Review and close out ${topic}`,
  ];
}

/** Break a task into 2–4 concrete goal steps. */
export function breakdownTaskIntoMicrotasks(rawTitle: string, totalMinutes: number): AIMicrotask[] {
  const title = cleanTaskTitle(rawTitle);

  if (totalMinutes <= 20) {
    return [{ title: capitalize(title), estimatedMinutes: totalMinutes }];
  }

  const stepCount = totalMinutes >= 90 ? 4 : totalMinutes >= 45 ? 3 : 2;
  const goals = goalsForTitle(title).slice(0, stepCount);
  const minutes = distributeMinutes(totalMinutes, stepCount);

  return goals.map((goal, i) => ({
    title: capitalize(goal),
    estimatedMinutes: Math.max(5, minutes[i] ?? 10),
  }));
}

export function estimateMinutesFromText(rawTitle: string): number {
  const t = normalizeTaskLanguage(rawTitle).toLowerCase();
  if (/\b(quick|fast|brief|text|email|reply|call|ping|dm)\b/.test(t)) return 15;
  if (/\b(read|skim|organize|clean|buy|pick up|errand|grocery)\b/.test(t)) return 25;
  if (/\b(review|format|edit|revise|outline)\b/.test(t)) return 35;
  if (/\b(write|draft|study|research|code|build|design|prepare|homework|analysis|analyze)\b/.test(t)) return 60;
  if (/\b(project|paper|essay|presentation|exam|final|literature)\b/.test(t)) return 90;
  if (rawTitle.length > 60) return 75;
  if (rawTitle.length > 35) return 45;
  return 30;
}

/** Detect legacy generic microtask labels from old schedules. */
export function isGenericMicrotaskTitle(title: string): boolean {
  return /^(Start|Continue|Finish|Prep|Do the work|Quick review):?\s/i.test(title.trim());
}
