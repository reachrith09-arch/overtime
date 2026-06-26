import { Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import type { Project } from "@/types";
import { formatDisplayDate } from "@/utils/date";

export function ProjectCard({ project }: { project: Project; onPress?: () => void }) {
  const { theme, primary } = useThemeColors();

  return (
    <Card style={{ marginBottom: spacing.md }}>
      <Text style={{ ...typography.body, fontWeight: "600", color: theme.text, letterSpacing: -0.2 }} numberOfLines={1}>
        {project.title}
      </Text>
      <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 6 }}>
        {[project.category, project.deadline ? `Due ${formatDisplayDate(project.deadline)}` : ""]
          .filter(Boolean)
          .join("  ·  ")}
      </Text>
      <View
        style={{
          height: 6,
          backgroundColor: theme.surfaceMuted,
          borderRadius: radius.pill,
          marginTop: 16,
          overflow: "hidden",
        }}
      >
        <View
          style={{
            width: `${project.progress}%`,
            height: "100%",
            backgroundColor: primary,
            borderRadius: radius.pill,
          }}
        />
      </View>
    </Card>
  );
}

export function MilestoneCard({
  title,
  progress,
  dueDate,
}: {
  title: string;
  progress: number;
  dueDate: string;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <Card variant="muted" style={{ marginBottom: spacing.sm, padding: 16 }}>
      <View style={{ flexDirection: "row", justifyContent: "space-between", gap: 12 }}>
        <Text style={{ ...typography.body, fontWeight: "500", color: theme.text, flex: 1 }}>{title}</Text>
        <Text style={{ ...typography.caption, color: theme.textMuted }}>{formatDisplayDate(dueDate)}</Text>
      </View>
      <View
        style={{
          height: 4,
          backgroundColor: theme.border,
          borderRadius: radius.pill,
          marginTop: 12,
          overflow: "hidden",
        }}
      >
        <View style={{ width: `${progress}%`, height: "100%", backgroundColor: primary }} />
      </View>
    </Card>
  );
}
