import { useEffect } from "react";
import { createSeedData } from "@/data/seed";
import { useProjectStore } from "@/store/useProjectStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { useTaskStore } from "@/store/useTaskStore";
import { useUserStore } from "@/store/useUserStore";
import { setupAndroidChannel } from "@/lib/notifications/scheduler";

export async function seedDemoDataForUser(userId: string) {
  if (useProjectStore.getState().projects.length > 0) return;
  const data = await createSeedData(userId);
  useProjectStore.getState().setProjects(data.projects, data.goals, data.milestones);
  useTaskStore.getState().setTasks(data.tasks);
  useSettingsStore.getState().setSeeded(true);
}

export function useAppBootstrap() {
  const hydrated = useUserStore((s) => s.hydrated);
  const user = useUserStore((s) => s.user);
  const seeded = useSettingsStore((s) => s.seeded);

  useEffect(() => {
    setupAndroidChannel();
  }, []);

  useEffect(() => {
    if (!hydrated || !user || seeded) return;
    void seedDemoDataForUser(user.id);
  }, [hydrated, user, seeded]);

  return { ready: hydrated };
}
