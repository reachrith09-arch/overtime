import { router } from "expo-router";
import { useCallback, useState } from "react";
import { ScrollView, View } from "react-native";
import { TimelineScroller, CalendarWeekStrip } from "@/components/timeline/TimelineView";
import { TimelineScheduleModal } from "@/components/timeline/VerticalTimeline";
import { Screen } from "@/components/ui/Screen";
import { EmptyState } from "@/components/ui/EmptyState";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { ScreenHeader } from "@/components/ui/Typography";
import { COPY } from "@/constants/copy";
import { spacing } from "@/constants/theme";
import { useHaptics } from "@/hooks/useHaptics";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useTimelineStore } from "@/store/useTimelineStore";
import type { Task, TimelineView as TV } from "@/types";

const VIEWS: { value: TV; label: string }[] = [
  { value: "day", label: "Day" },
  { value: "week", label: "Week" },
  { value: "month", label: "Month" },
];

export default function TimelineScreen() {
  const view = useTimelineStore((s) => s.view);
  const selectedDate = useTimelineStore((s) => s.selectedDate);
  const setView = useTimelineStore((s) => s.setView);
  const setSelectedDate = useTimelineStore((s) => s.setSelectedDate);
  const tasks = useTaskStore((s) => s.tasks);
  const updateTaskSchedule = useTaskStore((s) => s.updateTaskSchedule);
  const toggleTaskComplete = useTaskStore((s) => s.toggleTaskComplete);
  const projects = useProjectStore((s) => s.projects);
  const { success, selection } = useHaptics();

  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const handleToggleComplete = useCallback(
    (task: Task) => {
      toggleTaskComplete(task.id);
      if (task.status === "completed") {
        void selection();
      } else {
        void success();
      }
    },
    [toggleTaskComplete, success, selection],
  );

  const scheduled = tasks.filter(
    (t) => t.scheduledStart && (t.type === "task" || t.type === "microtask"),
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: spacing.screen, paddingBottom: spacing.md }}>
          <ScreenHeader title="Timeline" subtitle="Tap the circle to check off · clock to edit time" compact />
          <SegmentedControl options={VIEWS} value={view} onChange={setView} />
        </View>
        <CalendarWeekStrip selectedDate={selectedDate} onSelectDate={setSelectedDate} />
        {scheduled.length === 0 ? (
          <EmptyState icon="calendar-outline" title={COPY.noTimeline} body={COPY.noTimelineBody} />
        ) : (
          <TimelineScroller
            view={view}
            selectedDate={selectedDate}
            tasks={scheduled}
            allTasks={tasks}
            projects={projects}
            onTaskPress={(id) => router.push(`/task/${id}`)}
            onEditTime={setEditingTask}
            onToggleComplete={handleToggleComplete}
          />
        )}
      </ScrollView>

      <TimelineScheduleModal
        task={editingTask}
        visible={!!editingTask}
        onClose={() => setEditingTask(null)}
        onSave={(updated) => {
          updateTaskSchedule(updated.id, {
            scheduledStart: updated.scheduledStart,
            estimatedMinutes: updated.estimatedMinutes,
          });
        }}
      />
    </Screen>
  );
}
