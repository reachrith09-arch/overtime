import { addDays, format, parseISO, isValid } from "date-fns";

export function generateId(prefix = "id"): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function todayISO(): string {
  return format(new Date(), "yyyy-MM-dd");
}

export function nowISO(): string {
  return new Date().toISOString();
}

export function formatDisplayDate(iso: string): string {
  const d = parseISO(iso.length === 10 ? `${iso}T12:00:00` : iso);
  if (!isValid(d)) return iso;
  return format(d, "MMM d, yyyy");
}

export function formatTime(iso: string): string {
  const d = parseISO(iso);
  if (!isValid(d)) return "";
  return format(d, "h:mm a");
}

export function addDaysISO(iso: string, days: number): string {
  const d = parseISO(iso.length === 10 ? `${iso}T12:00:00` : iso);
  return format(addDays(d, days), "yyyy-MM-dd");
}

export function greetingForHour(hour = new Date().getHours()): string {
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function minutesToLabel(minutes: number): string {
  if (minutes < 60) return `${minutes}m`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m > 0 ? `${h}h ${m}m` : `${h}h`;
}

export function parseTimeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + (m ?? 0);
}

export function isWorkDay(date: Date, workDays: number[]): boolean {
  return workDays.includes(date.getDay());
}
