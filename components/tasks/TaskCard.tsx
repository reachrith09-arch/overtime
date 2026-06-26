import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { MetaRow } from "@/components/ui/Badges";
import { spacing, typography, useThemeColors } from "@/constants/theme";
import type { Project, Task } from "@/types";
import { minutesToLabel } from "@/utils/date";

interface TaskCardProps {
  task: Task;
  project?: Project;
  onPress?: () => void;
  onLongPress?: () => void;
  compact?: boolean;
}

export function TaskCard({ task, project, onPress, onLongPress, compact }: TaskCardProps) {
  const { theme } = useThemeColors();
  const statusLabel = task.status.replace(/_/g, " ");

  return (
    <Pressable onPress={onPress} onLongPress={onLongPress} accessibilityRole="button">
      <Card
        variant="default"
        style={{
          marginBottom: compact ? spacing.sm : spacing.md,
          padding: compact ? 14 : 16,
        }}
      >
        <Text style={{ ...typography.body, fontWeight: "500", color: theme.text }} numberOfLines={2}>
          {task.title}
        </Text>
        {project ? (
          <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 4 }} numberOfLines={1}>
            {project.title}
          </Text>
        ) : null}
        <View style={{ marginTop: 10 }}>
          <MetaRow
            items={[minutesToLabel(task.estimatedMinutes), statusLabel, task.priority !== "medium" ? task.priority : ""]}
          />
        </View>
      </Card>
    </Pressable>
  );
}
