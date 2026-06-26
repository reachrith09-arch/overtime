import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { OverthinkCard } from "@/components/ai/InsightCards";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { ScreenHeader } from "@/components/ui/Typography";
import { COPY, OVERthink_REASONS } from "@/constants/copy";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import { generateOverthinkPlan } from "@/lib/prioritization/getNextBestTask";
import { useTaskStore } from "@/store/useTaskStore";
import type { OverthinkReason } from "@/types";
import { Ionicons } from "@expo/vector-icons";

export default function OverthinkScreen() {
  const { theme } = useThemeColors();
  const tasks = useTaskStore((s) => s.tasks);
  const [reason, setReason] = useState<OverthinkReason | null>(null);
  const plan = reason ? generateOverthinkPlan(reason, tasks) : null;

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.xl }} showsVerticalScrollIndicator={false}>
        <View style={{ padding: spacing.screen }}>
          <ScreenHeader title={COPY.overthinking} subtitle="We will simplify today." />
        </View>

        {!plan ? (
          <View style={{ paddingHorizontal: spacing.screen, gap: spacing.sm }}>
            {OVERthink_REASONS.map((r) => (
              <Pressable
                key={r.value}
                onPress={() => setReason(r.value)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: spacing.md,
                  padding: spacing.md,
                  borderRadius: radius.md,
                  backgroundColor: theme.surfaceMuted,
                }}
              >
                <Ionicons name={r.icon as keyof typeof Ionicons.glyphMap} size={20} color={theme.textSecondary} />
                <Text style={{ ...typography.body, color: theme.text, flex: 1 }}>{r.label}</Text>
                <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
              </Pressable>
            ))}
          </View>
        ) : (
          <>
            <OverthinkCard
              nextAction={plan.nextAction}
              tinySteps={plan.tinySteps}
              fiveMinuteVersion={plan.fiveMinuteVersion}
              explanation={plan.calmingExplanation}
            />
            <View style={{ paddingHorizontal: spacing.screen, gap: spacing.sm, marginTop: spacing.md }}>
              <Button label="Start this step" variant="primary" onPress={() => router.push("/focus")} />
              <Button label="Choose another" variant="secondary" onPress={() => setReason(null)} />
            </View>
          </>
        )}
        <View style={{ paddingHorizontal: spacing.screen, marginTop: spacing.md }}>
          <Button label="Close" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
