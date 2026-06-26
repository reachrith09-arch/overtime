import { Ionicons } from "@expo/vector-icons";
import { format, parseISO } from "date-fns";
import { Modal, Pressable, Text, View } from "react-native";
import { TaskScheduleEditor } from "@/components/tasks/TaskScheduleEditor";
import { spacing, typography, radius, useThemeColors, statusColors } from "@/constants/theme";
import type { Project, Task } from "@/types";
import { formatTime } from "@/utils/date";
import { groupTimelineForDay, tasksForTimelineView, type TimelineGroup } from "@/utils/timelineGroups";

const LINE_WIDTH = 2;
const DOT_SIZE = 12;
const RAIL_LEFT = 28;

function statusColor(status: Task["status"], primary: string): string {
  return statusColors[status] ?? primary;
}

function TimelineDot({
  filled,
  color,
  small,
}: {
  filled?: boolean;
  color: string;
  small?: boolean;
}) {
  const size = small ? 8 : DOT_SIZE;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: filled ? color : "transparent",
        borderWidth: 2,
        borderColor: color,
      }}
    />
  );
}

function StepCard({
  task,
  onPress,
  onEditTime,
  onToggleComplete,
  nested,
}: {
  task: Task;
  onPress: () => void;
  onEditTime?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
  nested?: boolean;
}) {
  const { theme, primary } = useThemeColors();
  const completed = task.status === "completed";
  const color = statusColor(task.status, primary);
  const statusLabel = task.status.replace(/_/g, " ");

  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        flexDirection: "row",
        alignItems: "flex-start",
        gap: 12,
        backgroundColor: theme.surface,
        borderRadius: radius.md,
        padding: nested ? 12 : 14,
        borderWidth: 1,
        borderColor: task.status === "in_progress" ? `${primary}40` : theme.borderLight,
        opacity: completed ? 0.72 : 1,
      }}
    >
      {onToggleComplete ? (
        <Pressable
          onPress={(e) => {
            e.stopPropagation?.();
            onToggleComplete(task);
          }}
          hitSlop={8}
          style={{
            width: 26,
            height: 26,
            borderRadius: 13,
            borderWidth: 2,
            borderColor: completed ? color : theme.border,
            backgroundColor: completed ? color : "transparent",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 2,
          }}
        >
          {completed ? <Ionicons name="checkmark" size={16} color="#fff" /> : null}
        </Pressable>
      ) : null}
      <View style={{ flex: 1 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 4 }}>
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
          {task.scheduledStart ? (
            <Text style={{ ...typography.caption, color: primary, fontWeight: "600" }}>
              {formatTime(task.scheduledStart)}
            </Text>
          ) : null}
          <Text style={{ ...typography.caption, color: theme.textMuted }}>{task.estimatedMinutes}m</Text>
        </View>
        {onEditTime && task.scheduledStart ? (
          <Pressable
            onPress={(e) => {
              e.stopPropagation?.();
              onEditTime(task);
            }}
            hitSlop={10}
            style={{
              width: 28,
              height: 28,
              borderRadius: 14,
              backgroundColor: theme.surfaceMuted,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="time-outline" size={14} color={primary} />
          </Pressable>
        ) : null}
      </View>
      <Text
        style={{
          ...typography.body,
          fontWeight: nested ? "500" : "600",
          color: completed ? theme.textMuted : theme.text,
          fontSize: nested ? 15 : 16,
          lineHeight: 22,
          textDecorationLine: completed ? "line-through" : "none",
        }}
        numberOfLines={4}
      >
        {task.title}
      </Text>
      <Text style={{ ...typography.caption, color: color, marginTop: 6, textTransform: "capitalize" }}>
        {statusLabel}
        {task.priority === "urgent" || task.priority === "high" ? ` · ${task.priority}` : ""}
      </Text>
      </View>
    </Pressable>
  );
}

function TimelineGroupView({
  group,
  isLast,
  onTaskPress,
  onEditTime,
  onToggleComplete,
}: {
  group: TimelineGroup;
  isLast: boolean;
  onTaskPress: (id: string) => void;
  onEditTime?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
}) {
  const { theme, primary } = useThemeColors();
  const step = group.steps[0];
  if (!step) return null;

  const dotColor = statusColor(step.status, primary);
  const filled = step.status === "completed" || step.status === "in_progress";

  return (
    <View style={{ marginBottom: isLast ? 0 : spacing.md }}>
      {group.parent ? (
        <View style={{ flexDirection: "row", marginBottom: spacing.xs, paddingLeft: RAIL_LEFT + spacing.md }}>
          <Text style={{ ...typography.caption, color: theme.textMuted }}>
            Goal · <Text style={{ color: theme.textSecondary, fontWeight: "600" }}>{group.parent.title}</Text>
          </Text>
        </View>
      ) : group.project ? (
        <View style={{ flexDirection: "row", marginBottom: spacing.xs, paddingLeft: RAIL_LEFT + spacing.md }}>
          <Text style={{ ...typography.caption, color: theme.textMuted }} numberOfLines={1}>
            {group.project.title}
          </Text>
        </View>
      ) : null}

      <View style={{ flexDirection: "row", minHeight: 88 }}>
        <View style={{ width: RAIL_LEFT, alignItems: "center" }}>
          <TimelineDot filled={filled} color={dotColor} />
          {!isLast ? (
            <View
              style={{
                width: LINE_WIDTH,
                flex: 1,
                backgroundColor: theme.border,
                marginTop: 4,
                minHeight: 24,
                borderRadius: 1,
              }}
            />
          ) : null}
        </View>

        <View style={{ flex: 1, paddingRight: spacing.screen }}>
          <StepCard
            task={step}
            onPress={() => onTaskPress(step.id)}
            onEditTime={onEditTime}
            onToggleComplete={onToggleComplete}
          />
        </View>
      </View>
    </View>
  );
}

export function VerticalTimeline({
  groups,
  dateISO,
  onTaskPress,
  onEditTime,
  onToggleComplete,
}: {
  groups: TimelineGroup[];
  dateISO: string;
  onTaskPress: (id: string) => void;
  onEditTime?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
}) {
  const { theme } = useThemeColors();
  const label = format(parseISO(dateISO), "MMM d, yyyy");

  if (groups.length === 0) {
    return (
      <View style={{ paddingHorizontal: spacing.screen, paddingVertical: spacing.xl }}>
        <Text style={{ ...typography.body, color: theme.textMuted, textAlign: "center" }}>Nothing scheduled</Text>
      </View>
    );
  }

  return (
    <View style={{ paddingLeft: spacing.screen, paddingBottom: spacing.lg }}>
      <Text style={{ ...typography.caption, color: theme.textMuted, marginBottom: spacing.lg, paddingLeft: 4 }}>
        {label}
      </Text>
      {groups.map((group, index) => (
        <TimelineGroupView
          key={`${group.parent?.id ?? group.steps[0]?.id}-${index}`}
          group={group}
          isLast={index === groups.length - 1}
          onTaskPress={onTaskPress}
          onEditTime={onEditTime}
          onToggleComplete={onToggleComplete}
        />
      ))}
    </View>
  );
}

export function VerticalTimelineWeek({
  dates,
  tasks,
  allTasks,
  projects,
  onTaskPress,
  onEditTime,
  onToggleComplete,
}: {
  dates: string[];
  tasks: Task[];
  allTasks: Task[];
  projects: Project[];
  onTaskPress: (id: string) => void;
  onEditTime?: (task: Task) => void;
  onToggleComplete?: (task: Task) => void;
}) {
  const { theme } = useThemeColors();

  return (
    <View style={{ gap: spacing.xl }}>
      {dates.map((dateISO) => {
        const dayTasks = tasksForTimelineView(tasks, dateISO);
        if (dayTasks.length === 0) return null;
        const groups = groupTimelineForDay(dayTasks, allTasks, projects);
        return (
          <View key={dateISO}>
            <VerticalTimeline
              groups={groups}
              dateISO={dateISO}
              onTaskPress={onTaskPress}
              onEditTime={onEditTime}
              onToggleComplete={onToggleComplete}
            />
            <View style={{ height: 1, backgroundColor: theme.borderLight, marginHorizontal: spacing.screen }} />
          </View>
        );
      })}
    </View>
  );
}

export function TimelineScheduleModal({
  task,
  visible,
  onClose,
  onSave,
}: {
  task: Task | null;
  visible: boolean;
  onClose: () => void;
  onSave: (updated: Task) => void;
}) {
  const { theme } = useThemeColors();
  if (!task) return null;

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <Pressable
        style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.4)", justifyContent: "flex-end" }}
        onPress={onClose}
      >
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={{
            backgroundColor: theme.surface,
            borderTopLeftRadius: radius.xl,
            borderTopRightRadius: radius.xl,
            padding: spacing.screen,
            paddingBottom: 40,
            maxHeight: "80%",
          }}
        >
          <Text style={{ ...typography.title, color: theme.text, marginBottom: 4 }} numberOfLines={2}>
            {task.title}
          </Text>
          <Text style={{ ...typography.caption, color: theme.textMuted, marginBottom: spacing.lg }}>
            Adjust when this step happens and how long it takes
          </Text>
          <TaskScheduleEditor
            task={task}
            compact
            onSave={(updated) => {
              onSave(updated);
              onClose();
            }}
          />
        </Pressable>
      </Pressable>
    </Modal>
  );
}
