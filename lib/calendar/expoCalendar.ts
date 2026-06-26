import * as Calendar from "expo-calendar";
import { Platform } from "react-native";
import type { Task } from "@/types";

/** Avoids native crash when Info.plist calendar keys are missing (rebuild required). */
export async function requestCalendarPermissions(): Promise<boolean> {
  if (Platform.OS === "web") return false;
  try {
    const existing = await Calendar.getCalendarPermissionsAsync();
    if (existing.status === "granted") return true;
    const { status } = await Calendar.requestCalendarPermissionsAsync();
    return status === "granted";
  } catch {
    return false;
  }
}

export async function getDefaultCalendarId(): Promise<string | null> {
  const granted = await requestCalendarPermissions();
  if (!granted) return null;

  try {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const editable = calendars.find((c) => c.allowsModifications);
    return editable?.id ?? calendars[0]?.id ?? null;
  } catch {
    return null;
  }
}

export async function createTaskCalendarEvent(task: Task): Promise<string | null> {
  if (!task.scheduledStart || !task.scheduledEnd) return null;
  const calendarId = await getDefaultCalendarId();
  if (!calendarId) return null;

  try {
    return await Calendar.createEventAsync(calendarId, {
      title: `[Overtime] ${task.title}`,
      startDate: new Date(task.scheduledStart),
      endDate: new Date(task.scheduledEnd),
      notes: task.description,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    });
  } catch {
    return null;
  }
}

export async function getUpcomingEvents(days = 7): Promise<Calendar.Event[]> {
  const granted = await requestCalendarPermissions();
  if (!granted) return [];

  try {
    const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
    const ids = calendars.map((c) => c.id);
    if (ids.length === 0) return [];
    const start = new Date();
    const end = new Date(start.getTime() + days * 24 * 60 * 60_000);
    return Calendar.getEventsAsync(ids, start, end);
  } catch {
    return [];
  }
}

export function calendarUnavailableMessage(): string {
  return Platform.OS === "web"
    ? "Calendar sync is not available on web."
    : "Calendar access is not available yet. Rebuild the app once (pnpm run ios) if you just added calendar permissions.";
}
