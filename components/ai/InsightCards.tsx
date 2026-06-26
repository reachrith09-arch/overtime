import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import type { Task } from "@/types";
import { minutesToLabel } from "@/utils/date";

export function FocusTaskCard({
  task,
  reasoning,
  onStart,
  onComplete,
  onPause,
  isActive,
}: {
  task: Task;
  reasoning: string;
  onStart: () => void;
  onComplete: () => void;
  onPause: () => void;
  isActive: boolean;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <Card variant="hero" style={{ marginHorizontal: spacing.screen, padding: spacing.lg }}>
      <Text style={{ ...typography.label, color: primary, marginBottom: spacing.sm }}>Focus</Text>
      <Text style={{ ...typography.hero, color: theme.text, lineHeight: 32 }}>{task.title}</Text>
      <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: spacing.sm }}>
        {minutesToLabel(task.estimatedMinutes)}
      </Text>
      <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.md, lineHeight: 22 }}>
        {reasoning}
      </Text>
      <View style={{ flexDirection: "row", gap: spacing.sm, marginTop: spacing.lg }}>
        {!isActive ? (
          <View style={{ flex: 1 }}>
            <Button label="Begin" onPress={onStart} />
          </View>
        ) : (
          <>
            <View style={{ flex: 1 }}>
              <Button label="Pause" variant="secondary" onPress={onPause} />
            </View>
            <View style={{ flex: 1 }}>
              <Button label="Done" onPress={onComplete} />
            </View>
          </>
        )}
      </View>
    </Card>
  );
}

export function OverthinkCard({
  nextAction,
  tinySteps,
  fiveMinuteVersion,
  explanation,
}: {
  nextAction: string;
  tinySteps: string[];
  fiveMinuteVersion: string;
  explanation: string;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <Card variant="hero" style={{ marginHorizontal: spacing.screen, gap: spacing.md }}>
      <Text style={{ ...typography.label, color: primary }}>Just this</Text>
      <Text style={{ ...typography.title, color: theme.text, lineHeight: 28 }}>{nextAction}</Text>
      <Text style={{ ...typography.body, color: theme.textSecondary, lineHeight: 22 }}>{explanation}</Text>
      <View style={{ gap: spacing.sm, marginTop: spacing.sm }}>
        {tinySteps.map((step, i) => (
          <Text key={step} style={{ ...typography.body, color: theme.textSecondary }}>
            {i + 1}. {step}
          </Text>
        ))}
      </View>
      <View style={{ backgroundColor: theme.surfaceMuted, padding: spacing.md, borderRadius: radius.md, marginTop: spacing.sm }}>
        <Text style={{ ...typography.caption, color: theme.textMuted }}>5 minutes</Text>
        <Text style={{ ...typography.body, color: theme.text, marginTop: 4 }}>{fiveMinuteVersion}</Text>
      </View>
    </Card>
  );
}

export function AIInsightCard({ title, body }: { title: string; body: string }) {
  const { theme } = useThemeColors();
  return (
    <Card variant="muted">
      <Text style={{ ...typography.caption, color: theme.textMuted }}>{title}</Text>
      <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.sm, lineHeight: 22 }}>{body}</Text>
    </Card>
  );
}
