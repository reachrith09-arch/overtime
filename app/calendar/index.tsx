import { router } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { CalendarWeekStrip } from "@/components/timeline/TimelineView";
import { TaskCard } from "@/components/tasks/TaskCard";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { COPY } from "@/constants/copy";
import { useThemeColors } from "@/constants/theme";
import { getUpcomingEvents, calendarUnavailableMessage, requestCalendarPermissions } from "@/lib/calendar/expoCalendar";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { todayISO } from "@/utils/date";
import type * as Calendar from "expo-calendar";

export default function CalendarScreen() {
  const { theme } = useThemeColors();
  const [selectedDate, setSelectedDate] = useState(todayISO());
  const [events, setEvents] = useState<Calendar.Event[]>([]);
  const [hasAccess, setHasAccess] = useState<boolean | null>(null);
  const allTasks = useTaskStore((s) => s.tasks);
  const tasks = useMemo(
    () => allTasks.filter((t) => t.scheduledStart?.startsWith(selectedDate)),
    [allTasks, selectedDate],
  );
  const projects = useProjectStore((s) => s.projects);

  useEffect(() => {
    (async () => {
      const ok = await requestCalendarPermissions();
      setHasAccess(ok);
      if (ok) setEvents(await getUpcomingEvents(14));
    })();
  }, []);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ padding: 20 }}>
          <Button label="← Back" variant="ghost" onPress={() => router.back()} />
          <Text style={{ fontSize: 28, fontWeight: "800", color: theme.text, marginTop: 8 }}>Calendar</Text>
          <Text style={{ color: theme.textSecondary, marginTop: 4 }}>Your agenda and scheduled tasks</Text>
        </View>
        <CalendarWeekStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        <View style={{ paddingHorizontal: 20 }}>
          <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, marginBottom: 12 }}>Scheduled tasks</Text>
          {tasks.length === 0 ? (
            <EmptyState icon="sunny-outline" title={COPY.noTasksToday} body={COPY.noTasksTodayBody} />
          ) : (
            tasks.map((t) => (
              <TaskCard
                key={t.id}
                task={t}
                project={projects.find((p) => p.id === t.projectId)}
                onPress={() => router.push(`/task/${t.id}`)}
              />
            ))
          )}
          <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, marginTop: 24, marginBottom: 12 }}>
            Device calendar
          </Text>
          {hasAccess === false ? (
            <EmptyState icon="calendar-outline" title="No calendar access" body={calendarUnavailableMessage()} />
          ) : events.length === 0 ? (
            <Text style={{ color: theme.textMuted }}>No upcoming events in the next 2 weeks.</Text>
          ) : (
            events.slice(0, 10).map((e) => (
              <View
                key={e.id}
                style={{
                  padding: 12,
                  marginBottom: 8,
                  backgroundColor: theme.surface,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: theme.border,
                }}
              >
                <Text style={{ fontWeight: "600", color: theme.text }}>{e.title}</Text>
                <Text style={{ color: theme.textMuted, fontSize: 12, marginTop: 4 }}>
                  {new Date(e.startDate).toLocaleString()}
                </Text>
              </View>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
