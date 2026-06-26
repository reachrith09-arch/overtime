import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { Task } from "@/types";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export async function requestNotificationPermissions(): Promise<boolean> {
  const { status: existing } = await Notifications.getPermissionsAsync();
  if (existing === "granted") return true;
  const { status } = await Notifications.requestPermissionsAsync();
  return status === "granted";
}

export async function scheduleTaskReminder(task: Task): Promise<string | null> {
  if (!task.scheduledStart) return null;
  const start = new Date(task.scheduledStart);
  const trigger = new Date(start.getTime() - 10 * 60_000);
  if (trigger.getTime() <= Date.now()) return null;

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "Time to focus",
      body: `"${task.title}" starts in 10 minutes.`,
      data: { taskId: task.id },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: trigger,
    },
  });
  return id;
}

export async function scheduleDailyPlanningReminder(hour = 8, minute = 0): Promise<string | null> {
  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Plan your day",
      body: "A quick look at your timeline can make today feel lighter.",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
    },
  });
}

export async function scheduleDeadlineWarning(
  projectTitle: string,
  deadline: string,
): Promise<string | null> {
  const d = new Date(`${deadline}T09:00:00`);
  const warn = new Date(d.getTime() - 2 * 24 * 60 * 60_000);
  if (warn.getTime() <= Date.now()) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: "Deadline approaching",
      body: `"${projectTitle}" is due in 2 days. Your timeline has buffer built in.`,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: warn,
    },
  });
}

export async function cancelAllNotifications(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}

export function setupAndroidChannel(): void {
  if (Platform.OS === "android") {
    Notifications.setNotificationChannelAsync("default", {
      name: "Overtime",
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
}
