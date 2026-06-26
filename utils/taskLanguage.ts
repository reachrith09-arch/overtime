/**
 * Normalizes casual / slang task text so planners can estimate time and break work down.
 * Keeps the user's original wording elsewhere — this is for understanding only.
 */
const SLANG_REPLACEMENTS: [RegExp, string][] = [
  [/\bgotta\b/gi, "need to"],
  [/\bgonna\b/gi, "going to"],
  [/\bwanna\b/gi, "want to"],
  [/\bfinna\b/gi, "going to"],
  [/\bboutta\b/gi, "about to"],
  [/\btryna\b/gi, "trying to"],
  [/\bkinda\b/gi, "kind of"],
  [/\bsorta\b/gi, "sort of"],
  [/\blowkey\b/gi, ""],
  [/\bhighkey\b/gi, "really"],
  [/\bdeadass\b/gi, "seriously"],
  [/\bngl\b/gi, ""],
  [/\bidk\b/gi, "not sure"],
  [/\btbh\b/gi, ""],
  [/\bimo\b/gi, ""],
  [/\bfr\b/gi, "for real"],
  [/\basap\b/gi, "as soon as possible urgent"],
  [/\brn\b/gi, "right now"],
  [/\btmrw\b/gi, "tomorrow"],
  [/\btomm?\b/gi, "tomorrow"],
  [/\beod\b/gi, "end of day"],
  [/\beow\b/gi, "end of week"],
  [/\bhw\b/gi, "homework"],
  [/\bproj\b/gi, "project"],
  [/\bessay\b/gi, "essay"],
  [/\bchem\b/gi, "chemistry"],
  [/\bbio\b/gi, "biology"],
  [/\bmath\b/gi, "math"],
  [/\bstats\b/gi, "statistics"],
  [/\bfig\b/gi, "figure"],
  [/\brev\b/gi, "revise"],
  [/\bfinalize\b/gi, "finalize finish"],
  [/\bgrind\b/gi, "work on"],
  [/\bcram\b/gi, "study intensely"],
  [/\bknock out\b/gi, "complete"],
  [/\bwrap up\b/gi, "finish"],
  [/\bhit up\b/gi, "contact"],
  [/\bping\b/gi, "message contact"],
  [/\bslide into\b/gi, "message"],
  [/\bno cap\b/gi, ""],
  [/\bbussin\b/gi, ""],
];

const FILLER_RE = /\b(like|um|uh|literally|basically|just|stuff|things)\b/gi;

export function normalizeTaskLanguage(raw: string): string {
  let text = raw.trim();
  for (const [pattern, replacement] of SLANG_REPLACEMENTS) {
    text = text.replace(pattern, replacement);
  }
  text = text.replace(FILLER_RE, " ");
  return text.replace(/\s{2,}/g, " ").trim();
}

/** Display title: light cleanup without rewriting voice. */
export function cleanTaskTitle(raw: string): string {
  return raw
    .trim()
    .replace(/^[\s\-•*]+/, "")
    .replace(/\s{2,}/g, " ");
}

export function detectUrgency(normalized: string): "urgent" | "high" | null {
  const t = normalized.toLowerCase();
  if (/\b(urgent|asap|right now|today|due|deadline|eod)\b/.test(t)) return "urgent";
  if (/\b(important|priority|must|need to|before)\b/.test(t)) return "high";
  return null;
}

export function detectTaskKind(normalized: string): string {
  const t = normalized.toLowerCase();
  if (/\b(call|text|email|message|contact|ping|dm)\b/.test(t)) return "communication";
  if (/\b(study|cram|read|review|learn|exam|quiz|homework|hw)\b/.test(t)) return "study";
  if (/\b(write|draft|essay|paper|abstract|outline|report)\b/.test(t)) return "writing";
  if (/\b(research|analyze|compare|find sources|literature)\b/.test(t)) return "research";
  if (/\b(clean|organize|buy|grocery|pick up|errand|laundry)\b/.test(t)) return "errand";
  if (/\b(code|build|design|debug|fix|implement)\b/.test(t)) return "build";
  if (/\b(presentation|slides|deck|present)\b/.test(t)) return "presentation";
  if (/\b(workout|gym|run|walk|meditate)\b/.test(t)) return "wellness";
  return "general";
}
