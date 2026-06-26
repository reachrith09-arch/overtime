import { Ionicons } from "@expo/vector-icons";
import { Linking, Pressable, Share, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import type { Task, TaskAssist, TaskResource } from "@/types";

const RESOURCE_ICONS: Record<TaskResource["kind"], keyof typeof Ionicons.glyphMap> = {
  official: "ribbon-outline",
  video: "play-circle-outline",
  practice: "barbell-outline",
  article: "document-text-outline",
  tool: "open-outline",
  other: "link-outline",
};

function ResourceRow({ resource }: { resource: TaskResource }) {
  const { theme, primary } = useThemeColors();
  const icon = RESOURCE_ICONS[resource.kind] ?? "link-outline";

  return (
    <Pressable
      onPress={() => void Linking.openURL(resource.url)}
      style={{
        flexDirection: "row",
        alignItems: "flex-start",
        gap: spacing.sm,
        paddingVertical: 10,
      }}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: radius.sm,
          backgroundColor: `${primary}14`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Ionicons name={icon} size={18} color={primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ ...typography.body, fontWeight: "600", color: theme.text }}>{resource.title}</Text>
        {resource.description ? (
          <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 2, lineHeight: 18 }}>
            {resource.description}
          </Text>
        ) : null}
        <Text style={{ ...typography.caption, color: primary, marginTop: 4 }} numberOfLines={1}>
          {resource.url.replace(/^https?:\/\//, "")}
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
    </Pressable>
  );
}

function AssistBlock({ assist }: { assist: TaskAssist }) {
  const { theme, primary } = useThemeColors();

  return (
    <View style={{ marginTop: spacing.sm }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.sm }}>
        <Text style={{ ...typography.label, color: theme.textSecondary }}>{assist.title}</Text>
        <Pressable
          onPress={() => void Share.share({ message: assist.body })}
          hitSlop={8}
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 4,
            paddingHorizontal: 10,
            paddingVertical: 6,
            borderRadius: radius.pill,
            backgroundColor: `${primary}14`,
          }}
        >
          <Ionicons name="copy-outline" size={14} color={primary} />
          <Text style={{ ...typography.caption, color: primary, fontWeight: "600" }}>Share</Text>
        </Pressable>
      </View>
      <View
        style={{
          backgroundColor: theme.surfaceMuted,
          borderRadius: radius.md,
          padding: spacing.md,
          borderWidth: 1,
          borderColor: theme.borderLight,
        }}
      >
        <Text style={{ ...typography.body, color: theme.text, lineHeight: 24, fontSize: 15 }} selectable>
          {assist.body}
        </Text>
      </View>
    </View>
  );
}

export function TaskGoalAssist({ task }: { task: Task }) {
  const { theme } = useThemeColors();
  const hasResources = (task.resources?.length ?? 0) > 0;
  const hasAssists = (task.assists?.length ?? 0) > 0;

  if (!hasResources && !hasAssists) return null;

  return (
    <View style={{ marginTop: spacing.md, gap: spacing.sm }}>
      {hasResources ? (
        <Card>
          <Text style={{ ...typography.label, color: theme.textSecondary, marginBottom: spacing.xs }}>
            Study materials
          </Text>
          <Text style={{ ...typography.caption, color: theme.textMuted, marginBottom: spacing.sm, lineHeight: 18 }}>
            Curated links for this goal — tap to open.
          </Text>
          {task.resources!.map((resource, index) => (
            <View key={resource.url}>
              <ResourceRow resource={resource} />
              {index < task.resources!.length - 1 ? (
                <View style={{ height: 1, backgroundColor: theme.borderLight }} />
              ) : null}
            </View>
          ))}
        </Card>
      ) : null}

      {hasAssists
        ? task.assists!.map((assist) => (
            <Card key={`${assist.kind}-${assist.title}`}>
              <AssistBlock assist={assist} />
            </Card>
          ))
        : null}
    </View>
  );
}

/** Resolve parent goal task for microtasks so resources/drafts stay visible. */
export function resolveGoalTask(task: Task, allTasks: Task[]): Task {
  if (task.resources?.length || task.assists?.length) return task;
  if (!task.parentTaskId) return task;
  const parent = allTasks.find((t) => t.id === task.parentTaskId);
  if (!parent) return task;
  if (parent.type === "task") return parent;
  if (parent.parentTaskId) {
    const root = allTasks.find((t) => t.id === parent.parentTaskId && t.type === "task");
    if (root) return root;
  }
  return parent;
}
