import { addDays, format, parseISO, startOfWeek, eachDayOfInterval } from "date-fns";
import { Pressable, ScrollView, Text, View } from "react-native";
import { VerticalTimeline, VerticalTimelineWeek } from "@/components/timeline/VerticalTimeline";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import type { Project, Task, TimelineView } from "@/types";
import { groupTimelineForDay, tasksForTimelineView } from "@/utils/timelineGroups";
import { getActionableTasks, getTaskTreeChildren, getTaskTreeRoots } from "@/utils/taskTree";
import { todayISO } from "@/utils/date";

export function CalendarWeekStrip({
  selectedDate,
  onSelectDate,
}: {
  selectedDate: string;
  onSelectDate: (d: string) => void;
}) {
  const { theme, primary } = useThemeColors();
  const start = startOfWeek(parseISO(selectedDate), { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start, end: addDays(start, 6) });

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: spacing.md }}>
      <View style={{ flexDirection: "row", gap: 8, paddingHorizontal: spacing.screen }}>
        {days.map((d) => {
          const iso = format(d, "yyyy-MM-dd");
          const selected = iso === selectedDate;
          return (
            <Pressable
              key={iso}
              onPress={() => onSelectDate(iso)}
              style={{
                width: 48,
                alignItems: "center",
                paddingVertical: 10,
                borderRadius: radius.md,
                backgroundColor: selected ? primary : theme.surfaceMuted,
              }}
            >
              <Text
                style={{
                  ...typography.caption,
                  color: selected ? "#fff" : theme.textMuted,
                  fontSize: 11,
                  fontWeight: "500",
                }}
              >
                {format(d, "EEE")}
              </Text>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: selected ? "700" : "500",
                  color: selected ? "#fff" : theme.text,
                  marginTop: 2,
                }}
              >
                {format(d, "d")}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </ScrollView>
  );
}

export function TimelineScroller({
  view,
  selectedDate,
  tasks,
  allTasks,
  projects,
  onTaskPress,
  onEditTime,
  onToggleComplete,
}: {
  view: TimelineView;
  selectedDate: string;
  tasks: Task[];
  allTasks: Task[];
  projects: Project[];
  onTaskPress: (id: string) => void;
  onEditTime?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
}) {
  const date = selectedDate || todayISO();

  if (view === "day") {
    const dayTasks = tasksForTimelineView(tasks, date);
    const groups = groupTimelineForDay(dayTasks, allTasks, projects);
    return (
      <VerticalTimeline
        groups={groups}
        dateISO={date}
        onTaskPress={onTaskPress}
        onEditTime={onEditTime}
        onToggleComplete={onToggleComplete}
      />
    );
  }

  const days = view === "week" ? 7 : 30;
  const start = parseISO(selectedDate);
  const dates = Array.from({ length: days }, (_, i) => format(addDays(start, i), "yyyy-MM-dd"));

  return (
    <VerticalTimelineWeek
      dates={dates}
      tasks={tasks}
      allTasks={allTasks}
      projects={projects}
      onTaskPress={onTaskPress}
      onEditTime={onEditTime}
      onToggleComplete={onToggleComplete}
    />
  );
}

export function TaskTree({ tasks, projectId }: { tasks: Task[]; projectId: string }) {
  const { theme, primary } = useThemeColors();
  const projectTasks = tasks.filter((t) => t.projectId === projectId);
  const actionable = getActionableTasks(projectTasks);

  if (actionable.length === 0) {
    return (
      <Text style={{ ...typography.body, color: theme.textMuted, lineHeight: 22 }}>
        No tasks in this project yet. Add items in the To-do tab and tap Build my schedule.
      </Text>
    );
  }

  const roots = getTaskTreeRoots(projectTasks);
  const displayRoots =
    roots.length > 0
      ? roots
      : actionable.filter((t) => t.type === "task" || t.type === "subgoal");

  const renderNode = (task: Task, depth = 0) => {
    const children = getTaskTreeChildren(projectTasks, task);
    const typeLabel =
      task.type === "milestone"
        ? "Milestone"
        : task.type === "subgoal"
          ? "Group"
          : task.type === "microtask"
            ? "Step"
            : "Task";

    return (
      <View key={task.id} style={{ marginLeft: depth * 14, marginBottom: spacing.sm }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: spacing.sm }}>
          <View
            style={{
              marginTop: 4,
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: task.type === "microtask" ? theme.textMuted : primary,
            }}
          />
          <View style={{ flex: 1 }}>
            <Text style={{ ...typography.caption, color: theme.textMuted, marginBottom: 2 }}>{typeLabel}</Text>
            <Text
              style={{
                ...typography.body,
                fontWeight: depth === 0 ? "600" : "400",
                color: theme.text,
                fontSize: depth === 0 ? 15 : 14,
                lineHeight: 20,
              }}
            >
              {task.title}
            </Text>
          </View>
        </View>
        {children.map((c) => renderNode(c, depth + 1))}
      </View>
    );
  };

  return <View>{displayRoots.map((t) => renderNode(t))}</View>;
}
