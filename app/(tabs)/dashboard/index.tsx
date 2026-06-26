import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, ScrollView, Text, View } from "react-native";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { OverthinkingPrompt } from "@/components/home/OverthinkingPrompt";
import { IconBadge } from "@/components/ui/Chip";
import { ProfileButton } from "@/components/ui/ProfileButton";
import { SectionLabel } from "@/components/ui/Typography";
import { COPY } from "@/constants/copy";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import { getNextBestTask } from "@/lib/prioritization/getNextBestTask";
import { useProjectStore } from "@/store/useProjectStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useUserStore } from "@/store/useUserStore";
import { greetingForHour, formatDisplayDate, minutesToLabel } from "@/utils/date";
import { useHaptics } from "@/hooks/useHaptics";

export default function DashboardScreen() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const projects = useProjectStore((s) => s.projects);
  const tasks = useTaskStore((s) => s.tasks);
  const { light } = useHaptics();

  const userProjects = projects.filter((p) => p.userId === user?.id && p.status === "active");
  const next = getNextBestTask(tasks);
  const upcoming = [...userProjects]
    .filter((p) => p.deadline)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 2);

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ padding: spacing.screen, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flexDirection: "row", alignItems: "flex-start", justifyContent: "space-between", gap: spacing.md }}>
          <View style={{ flex: 1 }}>
            <Text style={{ ...typography.label, color: primary }}>{greetingForHour()}</Text>
            <Text style={{ ...typography.hero, color: theme.text, marginTop: 4, fontSize: 26 }}>
              {user?.name ?? "there"}
            </Text>
          </View>
          <ProfileButton />
        </View>

        <Card variant="hero" style={{ marginTop: spacing.lg }}>
          {next ? (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md }}>
                <IconBadge size={32} icon={<Ionicons name="arrow-forward-circle" size={18} color={primary} />} />
                <Text style={{ ...typography.label, color: primary }}>Next step</Text>
              </View>
              <Text style={{ ...typography.title, color: theme.text, lineHeight: 28 }}>{next.task.title}</Text>
              <View
                style={{
                  alignSelf: "flex-start",
                  marginTop: spacing.sm,
                  paddingHorizontal: 10,
                  paddingVertical: 4,
                  borderRadius: radius.pill,
                  backgroundColor: theme.surfaceMuted,
                }}
              >
                <Text style={{ ...typography.caption, color: theme.textSecondary }}>
                  {minutesToLabel(next.task.estimatedMinutes)}
                </Text>
              </View>
              <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.md, lineHeight: 22 }}>
                {next.reasoning}
              </Text>
              <View style={{ marginTop: spacing.lg, gap: spacing.sm }}>
                <Button
                  label="Start focus"
                  onPress={async () => {
                    await light();
                    router.push("/focus");
                  }}
                />
                <View style={{ alignItems: "center" }}>
                  <Button
                    label="Details"
                    variant="secondary"
                    onPress={() => router.push(`/task/${next.task.id}`)}
                    style={{ minWidth: 160, paddingHorizontal: 32 }}
                  />
                </View>
              </View>
            </>
          ) : (
            <>
              <View style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, marginBottom: spacing.md }}>
                <IconBadge size={32} icon={<Ionicons name="sunny-outline" size={18} color={primary} />} />
                <Text style={{ ...typography.label, color: primary }}>Your day is open</Text>
              </View>
              <Text style={{ ...typography.body, color: theme.textSecondary, lineHeight: 22 }}>
                {COPY.noTasksTodayBody}
              </Text>
              <View style={{ marginTop: spacing.lg }}>
                <Button label="Go to To-do" onPress={() => router.push("/todo")} />
              </View>
            </>
          )}
        </Card>

        <OverthinkingPrompt />

        {upcoming.length > 0 ? (
          <View style={{ marginTop: spacing.xl }}>
            <SectionLabel>Coming up</SectionLabel>
            <Card padded={false} style={{ overflow: "hidden" }}>
              {upcoming.map((p, i) => (
                <Pressable
                  key={p.id}
                  onPress={() => router.push(`/projects/${p.id}`)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 14,
                    paddingHorizontal: 20,
                    gap: spacing.sm,
                    borderTopWidth: i > 0 ? 1 : 0,
                    borderTopColor: theme.borderLight,
                  }}
                >
                  <Text style={{ ...typography.body, color: theme.text, flex: 1, fontWeight: "500" }} numberOfLines={1}>
                    {p.title}
                  </Text>
                  <Text style={{ ...typography.caption, color: theme.textMuted }}>{formatDisplayDate(p.deadline)}</Text>
                </Pressable>
              ))}
            </Card>
          </View>
        ) : null}

        <View style={{ marginTop: spacing.xl }}>
          <SectionLabel>Projects</SectionLabel>
          {userProjects.length === 0 ? (
            <EmptyState title={COPY.noProjects} body={COPY.noProjectsBody} />
          ) : (
            userProjects.slice(0, 5).map((p) => (
              <Pressable key={p.id} onPress={() => router.push(`/projects/${p.id}`)}>
                <ProjectCard project={p} />
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>
    </Screen>
  );
}
