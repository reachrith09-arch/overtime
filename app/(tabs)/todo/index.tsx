import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { buildScheduleFromTodoList } from "@/lib/ai/scheduleTodoList";
import { validateTodoScheduleInput } from "@/lib/ai/mockTodoScheduler";
import { TodoTaskRow } from "@/components/todo/TodoTaskRow";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip, IconBadge } from "@/components/ui/Chip";
import { LoadingState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/Typography";
import { spacing, typography, radius, useThemeColors, shadows } from "@/constants/theme";
import { SCHEDULE_LAYOUT_OPTIONS } from "@/constants/copy";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useTodoStore } from "@/store/useTodoStore";
import { useUserStore } from "@/store/useUserStore";
import { addDaysISO, todayISO } from "@/utils/date";
import { useHaptics } from "@/hooks/useHaptics";
import type { Intensity, ScheduleLayoutMode } from "@/types";

const DEADLINE_PRESETS = [
  { label: "3 days", days: 3 },
  { label: "1 week", days: 7 },
  { label: "2 weeks", days: 14 },
] as const;

export default function TodoScreen() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const items = useTodoStore((s) => s.items);
  const bulkText = useTodoStore((s) => s.bulkText);
  const removeItem = useTodoStore((s) => s.removeItem);
  const setBulkText = useTodoStore((s) => s.setBulkText);
  const getAllTaskTitles = useTodoStore((s) => s.getAllTaskTitles);
  const clearAll = useTodoStore((s) => s.clearAll);
  const addProject = useProjectStore((s) => s.addProject);
  const addTasks = useTaskStore((s) => s.addTasks);
  const { success } = useHaptics();

  const [deadline, setDeadline] = useState(addDaysISO(todayISO(), 7));
  const [layoutMode, setLayoutMode] = useState<ScheduleLayoutMode>("spread");
  const [loading, setLoading] = useState(false);

  const allTasks = useMemo(() => getAllTaskTitles(), [items, bulkText, getAllTaskTitles]);
  const taskCount = allTasks.length;

  const buildSchedule = async () => {
    if (!user) return;
    const titles = getAllTaskTitles();
    const input = {
      items: titles.map((title) => ({ title })),
      deadline,
      dailyAvailableMinutes: user.dailyCapacityMinutes,
      preferredWorkDays: user.preferredWorkDays,
      intensity: "balanced" as Intensity,
      layoutMode,
    };
    const err = validateTodoScheduleInput(input);
    if (err) {
      Alert.alert("To-do", err);
      return;
    }
    setLoading(true);
    try {
      const result = await buildScheduleFromTodoList(input, user.id, {
        dailyCapacityMinutes: user.dailyCapacityMinutes,
        preferredWorkDays: user.preferredWorkDays,
        preferredWorkHours: user.preferredWorkHours,
        timezone: user.timezone,
      });
      addProject(result.project, result.goal, result.milestones);
      addTasks(result.tasks);
      clearAll();
      await success();
      Alert.alert("Schedule ready", result.summary, [
        { text: "View timeline", onPress: () => router.push("/timeline") },
        { text: "Stay here", style: "cancel" },
      ]);
    } catch {
      Alert.alert("Scheduling", "Could not build your schedule. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Turning your list into a calm schedule…" />
      </Screen>
    );
  }

  return (
    <Screen edges={["top"]}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={8}
      >
        <ScrollView
          contentContainerStyle={{
            padding: spacing.screen,
            paddingBottom: taskCount > 0 ? 160 : spacing.xxl,
          }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <ScreenHeader
            compact
            eyebrow="Brain dump"
            title="To-do"
            subtitle="Paste everything at once — one task per line. We'll break it into steps, find study links, and draft emails when it helps."
          />

          <Card variant="hero" style={{ marginBottom: spacing.lg }}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.md, marginBottom: spacing.md }}>
              <IconBadge icon={<Ionicons name="create-outline" size={20} color={primary} />} />
              <View style={{ flex: 1 }}>
                <Text style={{ ...typography.body, fontWeight: "600", color: theme.text }}>Your tasks</Text>
                <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 2 }}>
                  One per line · bullets OK
                </Text>
              </View>
              {taskCount > 0 ? (
                <View
                  style={{
                    backgroundColor: `${primary}18`,
                    paddingHorizontal: 10,
                    paddingVertical: 4,
                    borderRadius: radius.pill,
                  }}
                >
                  <Text style={{ ...typography.label, color: primary, fontSize: 12 }}>{taskCount}</Text>
                </View>
              ) : null}
            </View>

            <View
              style={{
                backgroundColor: theme.background,
                borderRadius: radius.md,
                borderWidth: 1,
                borderColor: theme.borderLight,
                minHeight: 180,
              }}
            >
              <TextInput
                value={bulkText}
                onChangeText={setBulkText}
                placeholder={"Finish homework\nCall dentist\nGrocery run\nStudy for midterm"}
                placeholderTextColor={theme.textMuted}
                multiline
                textAlignVertical="top"
                style={{
                  minHeight: 180,
                  padding: spacing.md,
                  color: theme.text,
                  fontSize: 16,
                  lineHeight: 26,
                }}
              />
            </View>
          </Card>

          {taskCount > 0 ? (
            <Card style={{ marginBottom: spacing.lg }}>
              <Text style={{ ...typography.label, color: theme.textSecondary, marginBottom: spacing.sm }}>
                Preview
              </Text>
              {allTasks.map((title, index) => {
                const saved = items.find((i) => i.title.toLowerCase() === title.toLowerCase());
                return (
                  <View key={`${title}-${index}`}>
                    {index > 0 ? <View style={{ height: 1, backgroundColor: theme.borderLight, marginLeft: 44 }} /> : null}
                    <TodoTaskRow
                      index={index + 1}
                      title={title}
                      onRemove={saved ? () => removeItem(saved.id) : undefined}
                    />
                  </View>
                );
              })}
            </Card>
          ) : (
            <View style={{ alignItems: "center", paddingVertical: spacing.xl, gap: spacing.sm }}>
              <IconBadge
                size={56}
                icon={<Ionicons name="sparkles-outline" size={26} color={primary} />}
              />
              <Text style={{ ...typography.body, color: theme.textSecondary, textAlign: "center", lineHeight: 22 }}>
                Start typing above — your list updates live.
              </Text>
            </View>
          )}

          {taskCount > 0 ? (
            <View style={{ gap: spacing.lg }}>
              <View style={{ gap: spacing.md }}>
                <Text style={{ ...typography.label, color: theme.textSecondary }}>Timeline layout</Text>
                <Text style={{ ...typography.caption, color: theme.textMuted, lineHeight: 20 }}>
                  How should these land on your calendar?
                </Text>
                {SCHEDULE_LAYOUT_OPTIONS.map((option) => (
                  <Pressable
                    key={option.value}
                    onPress={() => setLayoutMode(option.value)}
                    style={{
                      backgroundColor: layoutMode === option.value ? `${primary}12` : theme.surface,
                      borderRadius: radius.md,
                      padding: spacing.md,
                      borderWidth: 1.5,
                      borderColor: layoutMode === option.value ? primary : theme.borderLight,
                    }}
                  >
                    <Text
                      style={{
                        ...typography.body,
                        fontWeight: "600",
                        color: layoutMode === option.value ? primary : theme.text,
                      }}
                    >
                      {option.label}
                    </Text>
                    <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 4, lineHeight: 18 }}>
                      {option.description}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <View style={{ gap: spacing.md }}>
                <Text style={{ ...typography.label, color: theme.textSecondary }}>Finish by</Text>
              <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
                {DEADLINE_PRESETS.map((preset) => {
                  const value = addDaysISO(todayISO(), preset.days);
                  return (
                    <Chip
                      key={preset.label}
                      label={preset.label}
                      selected={deadline === value}
                      onPress={() => setDeadline(value)}
                    />
                  );
                })}
              </View>
              <TextInput
                value={deadline}
                onChangeText={setDeadline}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textMuted}
                style={{
                  backgroundColor: theme.surface,
                  borderRadius: radius.md,
                  paddingHorizontal: spacing.md,
                  height: 48,
                  color: theme.text,
                  fontSize: 15,
                  borderWidth: 1,
                  borderColor: theme.borderLight,
                }}
              />
              </View>
            </View>
          ) : null}
        </ScrollView>

        {taskCount > 0 ? (
          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: 0,
              paddingHorizontal: spacing.screen,
              paddingTop: spacing.md,
              paddingBottom: Platform.OS === "ios" ? 28 : spacing.md,
              backgroundColor: theme.surface,
              borderTopWidth: 1,
              borderTopColor: theme.borderLight,
              ...shadows.soft,
              gap: spacing.sm,
            }}
          >
            <Button label="Build my schedule" onPress={buildSchedule} size="lg" />
            <Pressable onPress={() => Alert.alert("Clear list?", "Remove all tasks?", [
              { text: "Cancel", style: "cancel" },
              { text: "Clear", style: "destructive", onPress: clearAll },
            ])} style={{ alignItems: "center", paddingVertical: 6 }}>
              <Text style={{ ...typography.caption, color: theme.textMuted }}>Clear list</Text>
            </Pressable>
          </View>
        ) : null}
      </KeyboardAvoidingView>
    </Screen>
  );
}
