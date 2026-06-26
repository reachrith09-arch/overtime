/** Split pasted or typed text into task titles (one per line). */
export function parseTodoLines(text: string): string[] {
  return text
    .split("\n")
    .map((line) => line.replace(/^[\s\-•*]+/, "").trim())
    .filter(Boolean)
    .map((line) => {
      // Strip trailing casual asides: "finish essay lol", "call mom asap"
      return line.replace(/\s+(lol|lmao|tbh|ngl|idk)\.?$/i, "").trim();
    })
    .filter(Boolean);
}

export function mergeUniqueTasks(existing: string[], incoming: string[]): string[] {
  const seen = new Set(existing.map((t) => t.toLowerCase()));
  const merged = [...existing];
  for (const title of incoming) {
    const key = title.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    merged.push(title);
  }
  return merged;
}
