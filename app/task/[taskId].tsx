import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MetaRow } from "@/components/ui/Badges";
import { TaskGoalAssist, resolveGoalTask } from "@/components/tasks/TaskGoalAssist";
import { TaskScheduleEditor } from "@/components/tasks/TaskScheduleEditor";
import { spacing, typography, colors, useThemeColors } from "@/constants/theme";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useUserStore } from "@/store/useUserStore";
import { formatDisplayDate, minutesToLabel } from "@/utils/date";
import { COPY } from "@/constants/copy";
import { useHaptics } from "@/hooks/useHaptics";

export default function TaskDetailScreen() {
  const { taskId } = useLocalSearchParams<{ taskId: string }>();
  const { theme } = useThemeColors();
  const id = taskId ?? "";
  const allTasks = useTaskStore((s) => s.tasks);
  const allProjects = useProjectStore((s) => s.projects);
  const task = useMemo(() => allTasks.find((t) => t.id === id), [allTasks, id]);
  const goalTask = useMemo(
    () => (task ? resolveGoalTask(task, allTasks) : undefined),
    [allTasks, task],
  );
  const project = useMemo(
    () => (task ? allProjects.find((p) => p.id === task.projectId) : undefined),
    [allProjects, task],
  );
  const user = useUserStore((s) => s.user);
  const completeTask = useTaskStore((s) => s.completeTask);
  const postponeTask = useTaskStore((s) => s.postponeTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const updateTaskSchedule = useTaskStore((s) => s.updateTaskSchedule);
  const { success } = useHaptics();

  if (!task) {
    return (
      <Screen>
        <View style={{ padding: spacing.screen }}>
          <Text style={{ ...typography.body, color: theme.text }}>Task not found.</Text>
          <Button label="Go back" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const onComplete = async () => {
    await success();
    completeTask(task.id);
    router.back();
  };

  const onPostpone = () => {
    if (!user) return;
    const msg = postponeTask(task.id, {
      dailyCapacityMinutes: user.dailyCapacityMinutes,
      preferredWorkDays: user.preferredWorkDays,
      preferredWorkHours: user.preferredWorkHours,
      timezone: user.timezone,
    });
    Alert.alert("Timeline updated", msg);
    router.back();
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.screen }} showsVerticalScrollIndicator={false}>
        <Text style={{ ...typography.caption, color: theme.textMuted }}>{project?.title}</Text>
        <Text style={{ ...typography.hero, color: theme.text, marginTop: spacing.xs, fontSize: 22 }}>{task.title}</Text>
        {task.description ? (
          <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.md, lineHeight: 22 }}>
            {task.description}
          </Text>
        ) : null}

        {goalTask ? <TaskGoalAssist task={goalTask} /> : null}
        <View style={{ marginTop: spacing.md }}>
          <MetaRow
            items={[
              task.status.replace(/_/g, " "),
              task.priority,
              `${task.energyLevel} energy`,
            ]}
          />
        </View>

        {task.scheduledStart ? (
          <Card style={{ marginTop: spacing.lg }}>
            <Text style={{ ...typography.label, color: theme.textSecondary, marginBottom: spacing.md }}>
              Schedule
            </Text>
            <TaskScheduleEditor
              task={task}
              onSave={(updated) => {
                updateTaskSchedule(updated.id, {
                  scheduledStart: updated.scheduledStart,
                  estimatedMinutes: updated.estimatedMinutes,
                });
              }}
            />
          </Card>
        ) : (
          <Card variant="muted" style={{ marginTop: spacing.lg }}>
            <Text style={{ ...typography.caption, color: theme.textMuted }}>Time</Text>
            <Text style={{ ...typography.title, color: theme.text, marginTop: 4, fontSize: 18 }}>
              {minutesToLabel(task.estimatedMinutes)}
            </Text>
          </Card>
        )}

        {task.aiReasoning ? (
          <Card variant="muted" style={{ marginTop: spacing.sm }}>
            <Text style={{ ...typography.caption, color: theme.textMuted }}>How we planned this</Text>
            <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.sm, lineHeight: 22 }}>
              {goalTask?.aiReasoning ?? task.aiReasoning}
            </Text>
          </Card>
        ) : null}
        <View style={{ gap: spacing.sm, marginTop: spacing.xl }}>
          {task.status !== "completed" ? (
            <>
              <Button label="Mark complete" onPress={onComplete} />
              <Button
                label="Start focus"
                variant="secondary"
                onPress={() => {
                  updateTask(task.id, { status: "in_progress" });
                  router.push("/focus");
                }}
              />
              <Button label={COPY.adjustPlan} variant="ghost" onPress={onPostpone} />
            </>
          ) : (
            <Text style={{ color: colors.success, textAlign: "center", ...typography.body }}>Completed</Text>
          )}
          <Button label="Close" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
