import { isSupabaseConfigured } from "@/lib/supabase/client";

/**
 * Cloud sync (Sign in with Apple + Supabase) ships when:
 * - Supabase env vars are set, and
 * - EXPO_PUBLIC_CLOUD_SYNC_ENABLED=1
 *
 * Until then, Settings shows "Coming soon" while the app stays local-first.
 */
export function isCloudSyncEnabled(): boolean {
  if (!isSupabaseConfigured()) return false;
  const flag = process.env.EXPO_PUBLIC_CLOUD_SYNC_ENABLED?.trim().toLowerCase();
  return flag === "1" || flag === "true";
}

export function isCloudSyncConfigured(): boolean {
  return isSupabaseConfigured();
}

export const SYNC_BENEFITS = [
  "Sync timelines across iPhone and iPad",
  "Backup if you get a new device",
  "Restore your plan after reinstalling",
] as const;
