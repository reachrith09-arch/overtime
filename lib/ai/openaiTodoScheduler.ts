import type { AIPlanOutput, TodoScheduleInput } from "@/types";
import { mockTodoScheduler } from "@/lib/ai/mockTodoScheduler";
import { validateAIPlanOutput } from "@/lib/ai/mockPlanner";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

function getApiKey(): string | undefined {
  return process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim() || undefined;
}

function buildPrompt(input: TodoScheduleInput): string {
  const taskList = input.items
    .map((item, i) => `${i + 1}. ${item.title}${item.notes ? ` (${item.notes})` : ""}`)
    .join("\n");

  const layoutInstruction =
    input.layoutMode === "back_to_back"
      ? `Layout: BACK-TO-BACK. User wants each goal's steps grouped together. The timeline scheduler will add breaks between goals and after long focus blocks.`
      : `Layout: SPREAD. User wants work spread across their day and week — do NOT imply all steps from one item should run consecutively. Each item is its own subgoal so the scheduler can alternate between them.`;

  return `You are Overtime. The user dumped their to-do list. Deeply understand each goal — subject, audience, urgency — then break it into a realistic plan with actionable microtasks.

Tasks:
${taskList}

Deadline: ${input.deadline}
Daily available minutes: ${input.dailyAvailableMinutes}
Preferred work days (0=Sun): ${input.preferredWorkDays.join(",")}
Pace: ${input.intensity}
${layoutInstruction}

Return ONLY valid JSON:
{
  "projectTitle": string,
  "summary": string (supportive, calm tone),
  "estimatedCompletionDate": "YYYY-MM-DD",
  "milestones": [{
    "title": "Your to-do list",
    "description": string,
    "dueDate": "${input.deadline}",
    "subgoals": [{
      "title": string (one subgoal PER user task, keep their wording),
      "description": string (what you understood about this specific goal),
      "tasks": [{
        "title": string (same as subgoal title),
        "description": string,
        "estimatedMinutes": number,
        "difficulty": "easy"|"medium"|"hard",
        "energyLevel": "low"|"medium"|"high",
        "priority": "low"|"medium"|"high"|"urgent",
        "dependencies": [],
        "aiReasoning": string (why you broke it down this way),
        "resources": [{ "title": string, "url": string, "kind": "official"|"video"|"practice"|"article"|"tool"|"other", "description": string }],
        "assists": [{ "kind": "email"|"message"|"call_script"|"checklist", "title": string, "body": string }],
        "microtasks": [{ "title": string, "estimatedMinutes": number, "description": string }]
      }]
    }]
  }]
}

Rules:
- One subgoal per user item — never bundle every item into a single subgoal.
- Think about what the user ACTUALLY needs:
  • AP / exam study → diagnostic → targeted review → timed practice; attach real URLs (College Board, Khan Academy, Albert.io, etc.)
  • Email someone → write a complete draft email in assists (Subject + body); microtasks: clarify ask → personalize draft → send
  • Call / text → talking points or message draft in assists
  • Writing / projects → outcome-based steps, not "Start/Continue/Finish"
- resources: 2–6 real, working HTTPS links when study or research is involved. Empty array if not applicable.
- assists: include email/message/call_script when communication is involved. Empty array otherwise.
- microtasks: 2–5 concrete steps with optional description explaining how to do that step.
- Understand slang (gotta, tmrw, hw, asap, rn, finna, chem, etc.).
- Realistic time estimates per task type.`;
}

export async function generateTodoSchedule(input: TodoScheduleInput): Promise<AIPlanOutput> {
  const apiKey = getApiKey();
  if (!apiKey) return mockTodoScheduler(input);

  try {
    const model = process.env.EXPO_PUBLIC_OPENAI_MODEL?.trim() || "gpt-4o-mini";
    const res = await fetch(OPENAI_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        temperature: 0.35,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You return only valid JSON for to-do scheduling. You understand informal and slang English in task lists." },
          { role: "user", content: buildPrompt(input) },
        ],
      }),
    });

    if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");

    const parsed = JSON.parse(content) as AIPlanOutput;
    if (!validateAIPlanOutput(parsed)) throw new Error("Invalid schedule shape");
    return parsed;
  } catch {
    return mockTodoScheduler(input);
  }
}
