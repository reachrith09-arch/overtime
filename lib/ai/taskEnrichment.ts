import type {
  AIMicrotask,
  Difficulty,
  EnergyLevel,
  TaskAssist,
  TaskResource,
} from "@/types";
import { breakdownTaskIntoMicrotasks, estimateMinutesFromText } from "@/lib/ai/taskBreakdown";
import { describeTaskUnderstanding, formatTaskMeta } from "@/utils/describeTask";
import {
  cleanTaskTitle,
  detectTaskKind,
  detectUrgency,
  normalizeTaskLanguage,
} from "@/utils/taskLanguage";

export interface EnrichedTaskPlan {
  intent: string;
  reasoning: string;
  description: string;
  estimatedMinutes: number;
  difficulty: Difficulty;
  energyLevel: EnergyLevel;
  microtasks: AIMicrotask[];
  resources: TaskResource[];
  assists: TaskAssist[];
}

type ApSubject = "chem" | "bio" | "calc" | "physics" | "stats" | "psych" | "ush" | "generic";

function estimateDifficulty(normalized: string): Difficulty {
  const t = normalized.toLowerCase();
  if (/\b(easy|quick|simple|brief|errand)\b/.test(t)) return "easy";
  if (/\b(hard|complex|difficult|research|final|exam|cram|ap\s)\b/.test(t)) return "hard";
  return "medium";
}

function estimateEnergy(difficulty: Difficulty): EnergyLevel {
  if (difficulty === "hard") return "high";
  if (difficulty === "easy") return "low";
  return "medium";
}

function detectApSubject(normalized: string): ApSubject | null {
  const t = normalized.toLowerCase();
  if (!/\b(ap|advanced placement)\b/.test(t) && !/\bap\s*(chem|bio|calc|physics)/.test(t)) {
    if (!/\b(chem|chemistry|biology|calculus|physics|statistics|psychology)\b/.test(t)) return null;
    if (!/\b(exam|test|final|midterm)\b/.test(t)) return null;
  }
  if (/\b(chem|chemistry)\b/.test(t)) return "chem";
  if (/\b(bio|biology)\b/.test(t)) return "bio";
  if (/\b(calc|calculus|precalc|pre-calc)\b/.test(t)) return "calc";
  if (/\b(physics)\b/.test(t)) return "physics";
  if (/\b(stats|statistics)\b/.test(t)) return "stats";
  if (/\b(psych|psychology)\b/.test(t)) return "psych";
  if (/\b(ush|u\.?s\.?\s*history|american history)\b/.test(t)) return "ush";
  if (/\bap\b/.test(t) || /\b(exam|test)\b/.test(t)) return "generic";
  return null;
}

function apResources(subject: ApSubject): TaskResource[] {
  const common: TaskResource[] = [
    {
      title: "AP Central — Course & Exam Info",
      url: "https://apstudents.collegeboard.org/",
      kind: "official",
      description: "Official College Board exam format, dates, and scoring.",
    },
  ];

  const bySubject: Record<ApSubject, TaskResource[]> = {
    chem: [
      {
        title: "AP Chemistry — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-chemistry",
        kind: "official",
        description: "Unit guides, science practices, and exam structure.",
      },
      {
        title: "Khan Academy — AP Chemistry",
        url: "https://www.khanacademy.org/science/ap-chemistry-beta",
        kind: "video",
        description: "Free videos and practice by unit.",
      },
      {
        title: "Albert.io — AP Chem Practice",
        url: "https://www.albert.io/ap-chemistry",
        kind: "practice",
        description: "MCQ and FRQ-style questions with explanations.",
      },
      {
        title: "Bozeman Science — AP Chemistry",
        url: "https://www.bozemanscience.com/ap-chemistry",
        kind: "video",
        description: "Quick concept reviews aligned to AP units.",
      },
      {
        title: "AP Chemistry FRQs (Past Years)",
        url: "https://apcentral.collegeboard.org/courses/ap-chemistry/exam/past-exam-questions",
        kind: "practice",
        description: "Real free-response questions to practice under timed conditions.",
      },
    ],
    bio: [
      {
        title: "AP Biology — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-biology",
        kind: "official",
      },
      {
        title: "Khan Academy — AP Biology",
        url: "https://www.khanacademy.org/science/ap-biology",
        kind: "video",
      },
      {
        title: "Albert.io — AP Bio Practice",
        url: "https://www.albert.io/ap-biology",
        kind: "practice",
      },
    ],
    calc: [
      {
        title: "AP Calculus AB/BC — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-calculus-ab",
        kind: "official",
      },
      {
        title: "Khan Academy — AP Calculus",
        url: "https://www.khanacademy.org/math/ap-calculus-ab",
        kind: "video",
      },
      {
        title: "Paul's Online Math Notes — Calculus",
        url: "https://tutorial.math.lamar.edu/classes/calci/calci.aspx",
        kind: "article",
      },
    ],
    physics: [
      {
        title: "AP Physics — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-physics-1",
        kind: "official",
      },
      {
        title: "Khan Academy — AP Physics 1",
        url: "https://www.khanacademy.org/science/ap-physics-1",
        kind: "video",
      },
    ],
    stats: [
      {
        title: "AP Statistics — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-statistics",
        kind: "official",
      },
      {
        title: "Khan Academy — AP Statistics",
        url: "https://www.khanacademy.org/math/ap-statistics",
        kind: "video",
      },
    ],
    psych: [
      {
        title: "AP Psychology — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-psychology",
        kind: "official",
      },
      {
        title: "Khan Academy — AP Psych",
        url: "https://www.khanacademy.org/test-prep/ap-psychology",
        kind: "video",
      },
    ],
    ush: [
      {
        title: "AP U.S. History — Course Overview",
        url: "https://apcentral.collegeboard.org/courses/ap-united-states-history",
        kind: "official",
      },
      {
        title: "Heimler's History — APUSH",
        url: "https://www.youtube.com/playlist?list=PL8dPuuaLjTLO9stL0N2Qv0a0K5w5vJq0V",
        kind: "video",
      },
    ],
    generic: [
      {
        title: "Khan Academy — AP Courses",
        url: "https://www.khanacademy.org/ap",
        kind: "video",
      },
    ],
  };

  return [...common, ...bySubject[subject]];
}

function apExamMicrotasks(subject: ApSubject, title: string): AIMicrotask[] {
  const label =
    subject === "chem"
      ? "AP Chemistry"
      : subject === "bio"
        ? "AP Biology"
        : subject === "calc"
          ? "AP Calculus"
          : subject === "physics"
            ? "AP Physics"
            : "your AP exam";

  return [
    {
      title: `Collect official ${label} materials (equation sheet, unit guides)`,
      estimatedMinutes: 20,
      description: "Download the formula sheet and skim the unit checklist so you know what the exam actually covers.",
    },
    {
      title: `Take a diagnostic ${label} practice set — mark every miss`,
      estimatedMinutes: 45,
      description: "One timed MCQ section or mixed set. Don't study while taking it — you need an honest weak-spot map.",
    },
    {
      title: "Review missed topics from the diagnostic",
      estimatedMinutes: 40,
      description: "Use videos or notes only for units you missed — not everything you already know.",
    },
    {
      title: `Timed FRQ / free-response practice for ${label}`,
      estimatedMinutes: 35,
      description: "Use a real past prompt. Grade against the rubric and rewrite weak parts.",
    },
    {
      title: "Final review: formulas + 10 flash problems on weak units",
      estimatedMinutes: 25,
      description: "Light session the day before — no new content, just confidence on trouble spots.",
    },
  ];
}

function parseEmailIntent(rawTitle: string, normalized: string): { recipient: string; topic: string } {
  const cleaned = cleanTaskTitle(rawTitle);
  const aboutMatch = cleaned.match(
    /(?:email|e-mail|message|dm|ping)\s+(?:my\s+)?(.+?)\s+(?:about|regarding|re:|re\s|on|for)\s+(.+)/i,
  );
  if (aboutMatch) {
    return { recipient: aboutMatch[1].trim(), topic: aboutMatch[2].trim() };
  }
  const simpleMatch = cleaned.match(/(?:email|e-mail|message|dm|ping)\s+(?:my\s+)?(.+)/i);
  if (simpleMatch) {
    const rest = simpleMatch[1].trim();
    return { recipient: rest, topic: "your request" };
  }
  return { recipient: "there", topic: coreTopicFromTitle(cleaned) };
}

function coreTopicFromTitle(title: string): string {
  return (
    title
      .replace(/^(email|e-mail|call|text|message|contact|ping|dm)\s+/i, "")
      .trim() || title
  );
}

function buildEmailAssist(rawTitle: string, normalized: string, notes?: string): TaskAssist {
  const { recipient, topic } = parseEmailIntent(rawTitle, normalized);
  const recipientLine = /^prof/i.test(recipient) ? `Professor ${recipient.replace(/^prof\.?\s*/i, "")}` : recipient;
  const subject = topic.length > 3 ? topic.charAt(0).toUpperCase() + topic.slice(1) : "Quick question";

  const body = `Subject: ${subject}

Hi ${recipientLine},

I hope you're doing well. I'm reaching out about ${topic}.

${notes?.trim() ? `${notes.trim()}\n\n` : ""}[Add 1–2 sentences of context — why you're writing and any relevant dates or deadlines.]

Would you be available to [your specific ask — meeting, extension, feedback, etc.]?

Thank you for your time,
[Your name]`;

  return {
    kind: "email",
    title: "Draft email",
    body,
  };
}

function buildMessageAssist(rawTitle: string, notes?: string): TaskAssist {
  const topic = coreTopicFromTitle(cleanTaskTitle(rawTitle));
  return {
    kind: "message",
    title: "Draft message",
    body: `Hey — quick note about ${topic}.

${notes?.trim() ?? "[What you need to say in 1–2 sentences.]"}

Let me know when you can. Thanks!`,
  };
}

function buildCallAssist(rawTitle: string, notes?: string): TaskAssist {
  const topic = coreTopicFromTitle(cleanTaskTitle(rawTitle));
  return {
    kind: "call_script",
    title: "Call talking points",
    body: `Goal: ${topic}

Opening:
• "Hi, this is [name]. Do you have a few minutes?"

Main points:
• ${notes?.trim() ?? "[What you need to ask or explain]"}
• [Backup detail if they push back]

Close:
• Confirm next step and thank them.`,
  };
}

function communicationMicrotasks(kind: "email" | "message" | "call", topic: string): AIMicrotask[] {
  if (kind === "email") {
    return [
      { title: "Clarify what you need from this email", estimatedMinutes: 5 },
      { title: "Personalize the draft and fill in context", estimatedMinutes: 10 },
      { title: "Send the email and note when to follow up", estimatedMinutes: 5 },
    ];
  }
  if (kind === "call") {
    return [
      { title: "Write 2–3 talking points", estimatedMinutes: 8 },
      { title: `Make the call about ${topic}`, estimatedMinutes: 15 },
      { title: "Log what they said and any next steps", estimatedMinutes: 5 },
    ];
  }
  return [
    { title: "Decide the one thing this message needs to say", estimatedMinutes: 5 },
    { title: "Send the message", estimatedMinutes: 5 },
  ];
}

/** Deep understanding + breakdown + resources/drafts for a single user goal. */
export function enrichTaskGoal(rawTitle: string, notes?: string): EnrichedTaskPlan {
  const title = cleanTaskTitle(rawTitle);
  const normalized = normalizeTaskLanguage(title);
  const understanding = describeTaskUnderstanding(title);
  const difficulty = estimateDifficulty(normalized);
  const energyLevel = estimateEnergy(difficulty);
  const apSubject = detectApSubject(normalized);
  const kind = detectTaskKind(normalized);
  const urgency = detectUrgency(normalized);

  if (apSubject) {
    const microtasks = apExamMicrotasks(apSubject, title);
    const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, 0);
    const reasoning = `This is AP exam prep — we broke it into diagnose → targeted review → timed practice, with official and free study links attached.`;
    return {
      intent: `ap_exam_${apSubject}`,
      reasoning,
      description: `${understanding.summary} ${formatTaskMeta(totalMinutes, "hard", "high", urgency === "urgent" ? "urgent" : "high")}`,
      estimatedMinutes: totalMinutes,
      difficulty: "hard",
      energyLevel: "high",
      microtasks,
      resources: apResources(apSubject),
      assists: [
        {
          kind: "checklist",
          title: "Study plan checklist",
          body: microtasks.map((m, i) => `${i + 1}. ${m.title}`).join("\n"),
        },
      ],
    };
  }

  if (/\b(email|e-mail)\b/i.test(normalized)) {
    const assist = buildEmailAssist(title, normalized, notes);
    const microtasks = communicationMicrotasks("email", coreTopicFromTitle(title));
    const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, 0);
    return {
      intent: "email",
      reasoning: "We parsed who you're emailing and drafted a starter you can personalize before sending.",
      description: `${understanding.summary} A draft email is ready below.`,
      estimatedMinutes: totalMinutes,
      difficulty: "easy",
      energyLevel: "low",
      microtasks,
      resources: [
        {
          title: "Gmail",
          url: "https://mail.google.com",
          kind: "tool",
          description: "Open your email to paste the draft.",
        },
      ],
      assists: [assist],
    };
  }

  if (/\b(call|phone|ring)\b/i.test(normalized)) {
    const assist = buildCallAssist(title, notes);
    const microtasks = communicationMicrotasks("call", coreTopicFromTitle(title));
    const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, 0);
    return {
      intent: "call",
      reasoning: "We built talking points so you know exactly what to say before you dial.",
      description: understanding.summary,
      estimatedMinutes: totalMinutes,
      difficulty: "easy",
      energyLevel: "low",
      microtasks,
      resources: [],
      assists: [assist],
    };
  }

  if (/\b(text|message|dm|ping|slide into)\b/i.test(normalized) && kind === "communication") {
    const assist = buildMessageAssist(title, notes);
    const microtasks = communicationMicrotasks("message", coreTopicFromTitle(title));
    const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, 0);
    return {
      intent: "message",
      reasoning: "Short message drafted — tweak the tone and send.",
      description: understanding.summary,
      estimatedMinutes: totalMinutes,
      difficulty: "easy",
      energyLevel: "low",
      microtasks,
      resources: [],
      assists: [assist],
    };
  }

  if (kind === "study" || /\b(exam|test|midterm|final|cram)\b/i.test(normalized)) {
    const microtasks = breakdownTaskIntoMicrotasks(title, estimateMinutesFromText(title));
    const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, 0);
    return {
      intent: "study",
      reasoning: "Study sessions work best as diagnose weak spots → focused review → practice under time pressure.",
      description: `${understanding.summary} ${formatTaskMeta(totalMinutes, difficulty, energyLevel, urgency === "urgent" ? "urgent" : "medium")}`,
      estimatedMinutes: totalMinutes,
      difficulty,
      energyLevel,
      microtasks,
      resources: [
        {
          title: "Khan Academy",
          url: "https://www.khanacademy.org",
          kind: "video",
          description: "Free lessons and practice by subject.",
        },
        {
          title: "Quizlet",
          url: "https://quizlet.com",
          kind: "practice",
          description: "Flashcards and practice tests.",
        },
      ],
      assists: [],
    };
  }

  const estimatedMinutes = estimateMinutesFromText(title);
  const microtasks = breakdownTaskIntoMicrotasks(title, estimatedMinutes);
  const totalMinutes = microtasks.reduce((s, m) => s + m.estimatedMinutes, estimatedMinutes);

  return {
    intent: kind,
    reasoning: `Broke "${title}" into concrete outcomes you can finish in focused sprints.`,
    description: `${understanding.summary} ${formatTaskMeta(totalMinutes, difficulty, energyLevel, urgency === "urgent" ? "urgent" : "medium")}`,
    estimatedMinutes: totalMinutes,
    difficulty,
    energyLevel,
    microtasks,
    resources: [],
    assists: [],
  };
}
