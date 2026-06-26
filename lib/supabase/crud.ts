import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { Project, Task } from "@/types";

/** Supabase CRUD — used when env vars are configured; otherwise Zustand/local storage is source of truth. */

export async function fetchProjects(userId: string): Promise<Project[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb.from("projects").select("*").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []) as unknown as Project[];
}

export async function upsertProject(project: Project): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("projects").upsert(project);
}

export async function fetchTasks(projectId: string): Promise<Task[]> {
  const sb = getSupabase();
  if (!sb) return [];
  const { data, error } = await sb.from("tasks").select("*").eq("project_id", projectId);
  if (error) throw error;
  return (data ?? []) as unknown as Task[];
}

export async function upsertTask(task: Task): Promise<void> {
  const sb = getSupabase();
  if (!sb) return;
  await sb.from("tasks").upsert(task);
}

export function isRemoteSyncEnabled(): boolean {
  return isSupabaseConfigured();
}
