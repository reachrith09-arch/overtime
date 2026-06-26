import type { User } from "@/types";

/**
 * Upload local projects/tasks to Supabase when cloud sync launches.
 * Stub — wire to lib/supabase/crud when EXPO_PUBLIC_CLOUD_SYNC_ENABLED=1.
 */
export async function migrateLocalDataToCloud(_user: User): Promise<{ ok: boolean; message: string }> {
  return {
    ok: true,
    message: "Your local timeline will be linked to your account. Full sync ships in a future update.",
  };
}
