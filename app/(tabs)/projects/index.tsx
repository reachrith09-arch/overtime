import { router } from "expo-router";
import { useMemo } from "react";
import { Pressable, ScrollView } from "react-native";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { ScreenHeader } from "@/components/ui/Typography";
import { COPY } from "@/constants/copy";
import { spacing } from "@/constants/theme";
import { useProjectStore } from "@/store/useProjectStore";
import { useUserStore } from "@/store/useUserStore";

export default function ProjectsScreen() {
  const user = useUserStore((s) => s.user);
  const allProjects = useProjectStore((s) => s.projects);
  const userId = user?.id ?? "";
  const projects = useMemo(
    () => allProjects.filter((p) => p.userId === userId),
    [allProjects, userId],
  );

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.screen, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader
          title="Projects"
          subtitle={projects.length === 0 ? "Start with one goal" : `${projects.length} active`}
        />
        {projects.length === 0 ? (
          <EmptyState title={COPY.noProjects} body={COPY.noProjectsBody} />
        ) : (
          projects.map((p) => (
            <Pressable key={p.id} onPress={() => router.push(`/projects/${p.id}`)}>
              <ProjectCard project={p} />
            </Pressable>
          ))
        )}
        <Button label={COPY.createGoal} variant="soft" onPress={() => router.push("/create")} style={{ marginTop: spacing.lg }} />
      </ScrollView>
    </Screen>
  );
}
