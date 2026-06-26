import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Input, TextArea } from "@/components/ui/Input";
import { LoadingState } from "@/components/ui/EmptyState";
import { generateAIPlan } from "@/lib/ai/openaiPlanner";
import { planToEntities, scheduleTasks } from "@/lib/scheduling/rescheduleTimeline";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useUserStore } from "@/store/useUserStore";
import { addDaysISO, todayISO } from "@/utils/date";
import { useThemeColors } from "@/constants/theme";
import { INTENSITY_OPTIONS } from "@/constants/copy";
import type { Intensity } from "@/types";

export default function CreateAI() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const addProject = useProjectStore((s) => s.addProject);
  const addTasks = useTaskStore((s) => s.addTasks);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [deadline, setDeadline] = useState(addDaysISO(todayISO(), 21));
  const [dailyMinutes, setDailyMinutes] = useState(String(user?.dailyCapacityMinutes ?? 120));
  const [intensity, setIntensity] = useState<Intensity>("balanced");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!title.trim()) {
      Alert.alert("Goal", "Add a title for your goal.");
      return;
    }
    if (!user) return;
    setLoading(true);
    try {
      const plan = await generateAIPlan({
        goalTitle: title.trim(),
        description: description.trim(),
        deadline,
        dailyAvailableMinutes: Number(dailyMinutes) || 120,
        preferredWorkDays: user.preferredWorkDays,
        intensity,
      });
      const entities = planToEntities(plan, user.id);
      const scheduled = scheduleTasks(entities.tasks, {
        dailyCapacityMinutes: user.dailyCapacityMinutes,
        preferredWorkDays: user.preferredWorkDays,
        preferredWorkHours: user.preferredWorkHours,
        timezone: user.timezone,
      });
      addProject(entities.project, entities.goal, entities.milestones);
      addTasks(scheduled);
      router.replace(`/timeline/${entities.project.id}`);
    } catch {
      Alert.alert("Planning", "We couldn't generate a plan right now. Try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Screen>
        <LoadingState message="Building your timeline with realistic steps…" />
      </Screen>
    );
  }

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: theme.text }}>AI goal planner</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>We will break this into calm, doable steps.</Text>
        <View style={{ gap: 16, marginTop: 24 }}>
          <Input label="Goal title" value={title} onChangeText={setTitle} placeholder="Finish CRISPR research paper" />
          <TextArea label="Description" value={description} onChangeText={setDescription} placeholder="What does done look like?" />
          <Input label="Deadline (YYYY-MM-DD)" value={deadline} onChangeText={setDeadline} />
          <Input label="Daily available time (minutes)" value={dailyMinutes} onChangeText={setDailyMinutes} keyboardType="numeric" />
          <Text style={{ color: theme.textSecondary, fontWeight: "600" }}>Intensity</Text>
          <View style={{ gap: 8 }}>
            {INTENSITY_OPTIONS.map((opt) => (
              <Pressable
                key={opt.value}
                onPress={() => setIntensity(opt.value)}
                style={{
                  padding: 14,
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: intensity === opt.value ? primary : theme.border,
                  backgroundColor: intensity === opt.value ? `${primary}12` : theme.surface,
                }}
              >
                <Text style={{ fontWeight: "700", color: theme.text }}>{opt.label}</Text>
                <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: 4 }}>{opt.description}</Text>
              </Pressable>
            ))}
          </View>
          <Button label="Generate timeline" onPress={submit} />
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
