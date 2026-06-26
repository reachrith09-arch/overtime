import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Input, TextArea } from "@/components/ui/Input";
import { useThemeColors } from "@/constants/theme";
import { useUserStore } from "@/store/useUserStore";
import { useProjectStore, createBlankProject } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import { generateId, addDaysISO, todayISO } from "@/utils/date";
import type { Goal, Task } from "@/types";

export default function CreateManual() {
  const { theme } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const addProject = useProjectStore((s) => s.addProject);
  const addTasks = useTaskStore((s) => s.addTasks);
  const [title, setTitle] = useState("");
  const [tasksText, setTasksText] = useState("");

  const submit = () => {
    if (!user || !title.trim()) {
      Alert.alert("Project", "Add a project title.");
      return;
    }
    const project = createBlankProject(user.id, title.trim());
    project.deadline = addDaysISO(todayISO(), 14);
    project.description = "Manual to-do list";
    const goal: Goal = {
      id: generateId("goal"),
      projectId: project.id,
      title: project.title,
      description: project.description,
      deadline: project.deadline,
      status: "not_started",
      progress: 0,
    };
    const now = new Date().toISOString();
    const lines = tasksText.split("\n").map((l) => l.trim()).filter(Boolean);
    const newTasks: Task[] = lines.map((line) => ({
      id: generateId("task"),
      projectId: project.id,
      title: line,
      description: "",
      type: "task",
      priority: "medium",
      difficulty: "medium",
      energyLevel: "medium",
      estimatedMinutes: 30,
      status: "not_started",
      dependencies: [],
      tags: [],
      createdAt: now,
      updatedAt: now,
    }));

    const scheduled = scheduleTasks(newTasks, {
      dailyCapacityMinutes: user.dailyCapacityMinutes,
      preferredWorkDays: user.preferredWorkDays,
      preferredWorkHours: user.preferredWorkHours,
      timezone: user.timezone,
    });

    addProject(project, goal, []);
    addTasks(scheduled);
    router.replace(`/projects/${project.id}`);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: theme.text }}>Manual list</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>One task per line — we will schedule them for you.</Text>
        <View style={{ gap: 16, marginTop: 24 }}>
          <Input label="Project title" value={title} onChangeText={setTitle} placeholder="Weekly errands" />
          <TextArea
            label="Tasks (one per line)"
            value={tasksText}
            onChangeText={setTasksText}
            placeholder={"Buy groceries\nEmail professor\nReview notes"}
          />
          <Button label="Create & schedule" onPress={submit} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
