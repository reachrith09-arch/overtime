import { router, useLocalSearchParams } from "expo-router";
import { useMemo } from "react";
import { ScrollView, Text, View } from "react-native";
import { TimelineScroller } from "@/components/timeline/TimelineView";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { useThemeColors } from "@/constants/theme";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useTimelineStore } from "@/store/useTimelineStore";

export default function ProjectTimelineScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const { theme } = useThemeColors();
  const id = projectId ?? "";
  const allProjects = useProjectStore((s) => s.projects);
  const allTasks = useTaskStore((s) => s.tasks);
  const toggleTaskComplete = useTaskStore((s) => s.toggleTaskComplete);
  const project = useMemo(() => allProjects.find((p) => p.id === id), [allProjects, id]);
  const tasks = useMemo(() => allTasks.filter((t) => t.projectId === id), [allTasks, id]);
  const view = useTimelineStore((s) => s.view);
  const selectedDate = useTimelineStore((s) => s.selectedDate);

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ paddingBottom: 32 }}>
        <View style={{ padding: 20 }}>
          <Button label="← Back" variant="ghost" onPress={() => router.back()} />
          <Text style={{ fontSize: 26, fontWeight: "800", color: theme.text, marginTop: 8 }}>
            {project?.title ?? "Timeline"}
          </Text>
          <Text style={{ color: theme.textSecondary, marginTop: 4 }}>Generated schedule for this project</Text>
        </View>
        <TimelineScroller
          view={view}
          selectedDate={selectedDate}
          tasks={tasks}
          allTasks={tasks}
          projects={allProjects}
          onTaskPress={(id) => router.push(`/task/${id}`)}
          onToggleComplete={(task) => toggleTaskComplete(task.id)}
        />
        {project ? (
          <View style={{ padding: 20 }}>
            <Button label="Project details" variant="secondary" onPress={() => router.push(`/projects/${project.id}`)} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
