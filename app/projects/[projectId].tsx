import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { MilestoneCard } from "@/components/projects/ProjectCard";
import { TaskTree } from "@/components/timeline/TimelineView";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { useThemeColors } from "@/constants/theme";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useUserStore } from "@/store/useUserStore";
import { formatDisplayDate, minutesToLabel } from "@/utils/date";
import { estimatedRemainingMinutes } from "@/utils/progress";
import { generateAIPlan } from "@/lib/ai/openaiPlanner";
import { planToEntities, scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import { COPY } from "@/constants/copy";

export default function ProjectDetailScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { theme } = useThemeColors();
  const id = projectId ?? "";
  const allProjects = useProjectStore((s) => s.projects);
  const allMilestones = useProjectStore((s) => s.milestones);
  const allTasks = useTaskStore((s) => s.tasks);
  const project = useMemo(() => allProjects.find((p) => p.id === id), [allProjects, id]);
  const milestones = useMemo(
    () => allMilestones.filter((m) => m.projectId === id).sort((a, b) => a.order - b.order),
    [allMilestones, id],
  );
  const tasks = useMemo(() => allTasks.filter((t) => t.projectId === id), [allTasks, id]);
  const user = useUserStore((s) => s.user);
  const setTasks = useTaskStore((s) => s.setTasks);
  const updateProject = useProjectStore((s) => s.updateProject);

  if (!project) {
    return (
      <Screen>
        <View style={{ padding: 24 }}>
          <Text style={{ color: theme.text }}>Project not found.</Text>
          <Button label="Back" variant="ghost" onPress={() => router.back()} />
        </View>
      </Screen>
    );
  }

  const remaining = estimatedRemainingMinutes(tasks, project.id);

  const regenerate = async () => {
    if (!user) return;
    Alert.alert("Regenerate plan", "This will replace uncompleted scheduled tasks with a fresh AI plan.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Regenerate",
        onPress: async () => {
          const plan = await generateAIPlan({
            goalTitle: project.title,
            description: project.description,
            deadline: project.deadline,
            dailyAvailableMinutes: user.dailyCapacityMinutes,
            preferredWorkDays: user.preferredWorkDays,
            intensity: "balanced",
          });
          const entities = planToEntities(plan, user.id, project.category);
          const kept = allTasks.filter(
            (t) => t.projectId !== project.id || t.status === "completed",
          );
          const scheduled = scheduleTasks(entities.tasks, {
            dailyCapacityMinutes: user.dailyCapacityMinutes,
            preferredWorkDays: user.preferredWorkDays,
            preferredWorkHours: user.preferredWorkHours,
            timezone: user.timezone,
          });
          setTasks([...kept, ...scheduled]);
          updateProject(project.id, {
            aiSummary: plan.summary,
            estimatedCompletionDate: plan.estimatedCompletionDate,
          });
          Alert.alert("Done", COPY.timelineUpdated);
        },
      },
    ]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <View style={{ flexDirection: "row", gap: 16, alignItems: "center", marginTop: 8 }}>
          <ProgressRing progress={project.progress} size={72} stroke={7} />
          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 24, fontWeight: "800", color: theme.text }}>{project.title}</Text>
            <Text style={{ color: theme.textSecondary, marginTop: 4 }}>{project.category}</Text>
          </View>
        </View>
        <Text style={{ color: theme.textSecondary, marginTop: 16, lineHeight: 22 }}>{project.description}</Text>
        <Card style={{ marginTop: 16 }}>
          <Text style={{ color: theme.textMuted, fontSize: 13 }}>Deadline</Text>
          <Text style={{ color: theme.text, fontWeight: "600" }}>{formatDisplayDate(project.deadline)}</Text>
          <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 12 }}>Remaining work</Text>
          <Text style={{ color: theme.text, fontWeight: "600" }}>{minutesToLabel(remaining)}</Text>
          {project.estimatedCompletionDate ? (
            <>
              <Text style={{ color: theme.textMuted, fontSize: 13, marginTop: 12 }}>Projected completion</Text>
              <Text style={{ color: theme.text, fontWeight: "600" }}>
                {formatDisplayDate(project.estimatedCompletionDate)}
              </Text>
            </>
          ) : null}
        </Card>
        {project.aiSummary ? (
          <Card style={{ marginTop: 12 }}>
            <Text style={{ fontWeight: "700", color: theme.text }}>AI plan summary</Text>
            <Text style={{ color: theme.textSecondary, marginTop: 8, lineHeight: 20 }}>{project.aiSummary}</Text>
          </Card>
        ) : null}
        <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, marginTop: 24, marginBottom: 12 }}>
          Milestones
        </Text>
        {milestones.map((m) => (
          <MilestoneCard key={m.id} title={m.title} progress={m.progress} dueDate={m.dueDate} />
        ))}
        <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, marginTop: 16, marginBottom: 12 }}>
          Task tree
        </Text>
        <Card>
          <TaskTree tasks={tasks} projectId={project.id} />
        </Card>
        <View style={{ gap: 12, marginTop: 24 }}>
          <Button label="View timeline" variant="soft" onPress={() => router.push(`/timeline/${project.id}`)} />
          <Button label="Regenerate plan" variant="secondary" onPress={regenerate} />
        </View>
      </ScrollView>
    </Screen>
  );
}
