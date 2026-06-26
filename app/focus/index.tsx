import { router } from "expo-router";
import { useState } from "react";
import { Text, View } from "react-native";
import { FocusTaskCard } from "@/components/ai/InsightCards";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { COPY } from "@/constants/copy";
import { spacing, typography, useThemeColors } from "@/constants/theme";
import { getNextBestTask } from "@/lib/prioritization/getNextBestTask";
import { useTaskStore } from "@/store/useTaskStore";
import { useHaptics } from "@/hooks/useHaptics";

export default function FocusScreen() {
  const { theme } = useThemeColors();
  const tasks = useTaskStore((s) => s.tasks);
  const completeTask = useTaskStore((s) => s.completeTask);
  const updateTask = useTaskStore((s) => s.updateTask);
  const { success, medium } = useHaptics();
  const [active, setActive] = useState(false);

  const next = getNextBestTask(tasks);

  if (!next) {
    return (
      <Screen>
        <View style={{ padding: spacing.screen }}>
          <Button label="← Back" variant="ghost" onPress={() => router.back()} />
          <EmptyState icon="ellipse-outline" title={COPY.noTasksToday} body={COPY.easiestStep} />
        </View>
      </Screen>
    );
  }

  return (
    <Screen>
      <View style={{ flex: 1, justifyContent: "center" }}>
        <View style={{ paddingHorizontal: spacing.screen, marginBottom: spacing.md }}>
          <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        </View>
        <Text style={{ textAlign: "center", ...typography.caption, color: theme.textMuted, marginBottom: spacing.md }}>
          One thing at a time
        </Text>
        <FocusTaskCard
          task={next.task}
          reasoning={next.reasoning}
          isActive={active}
          onStart={async () => {
            await medium();
            updateTask(next.task.id, { status: "in_progress" });
            setActive(true);
          }}
          onPause={() => setActive(false)}
          onComplete={async () => {
            await success();
            completeTask(next.task.id);
            setActive(false);
            router.back();
          }}
        />
      </View>
    </Screen>
  );
}
