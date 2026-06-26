import type { AIPlanInput, AIPlanOutput } from "@/types";
import { mockPlanner, validateAIPlanOutput } from "@/lib/ai/mockPlanner";

const OPENAI_URL = "https://api.openai.com/v1/chat/completions";

function getApiKey(): string | undefined {
  return process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim() || undefined;
}

function buildPrompt(input: AIPlanInput): string {
  return `You are Overtime, an AI planning assistant. Break this goal into a realistic timeline.

Goal: ${input.goalTitle}
Description: ${input.description}
Deadline: ${input.deadline}
Daily available minutes: ${input.dailyAvailableMinutes}
Preferred work days (0=Sun): ${input.preferredWorkDays.join(",")}
Intensity: ${input.intensity}

Return ONLY valid JSON matching this schema:
{
  "projectTitle": string,
  "summary": string (encouraging, supportive tone),
  "estimatedCompletionDate": "YYYY-MM-DD",
  "milestones": [{
    "title": string,
    "description": string,
    "dueDate": "YYYY-MM-DD",
    "subgoals": [{
      "title": string,
      "description": string,
      "tasks": [{
        "title": string,
        "description": string,
        "estimatedMinutes": number,
        "difficulty": "easy"|"medium"|"hard",
        "energyLevel": "low"|"medium"|"high",
        "priority": "low"|"medium"|"high"|"urgent",
        "dependencies": string[],
        "microtasks": [{ "title": string, "estimatedMinutes": number }]
      }]
    }]
  }]
}

Rules: prefer small tasks, include dependencies, leave buffer before deadline, use supportive language.`;
}

export async function generateAIPlan(input: AIPlanInput): Promise<AIPlanOutput> {
  const apiKey = getApiKey();
  if (!apiKey) {
    return mockPlanner(input);
  }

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
        temperature: 0.4,
        response_format: { type: "json_object" },
        messages: [
          { role: "system", content: "You return only valid JSON for project planning." },
          { role: "user", content: buildPrompt(input) },
        ],
      }),
    });

    if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const content = data.choices?.[0]?.message?.content;
    if (!content) throw new Error("Empty AI response");

    const parsed = JSON.parse(content) as AIPlanOutput;
    if (!validateAIPlanOutput(parsed)) throw new Error("Invalid AI plan shape");
    return parsed;
  } catch {
    return mockPlanner(input);
  }
}
