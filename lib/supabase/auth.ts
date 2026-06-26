import { getSupabase, isSupabaseConfigured } from "@/lib/supabase/client";
import type { User } from "@/types";
import { generateId } from "@/utils/date";

export interface AuthResult {
  user: User | null;
  error?: string;
}

function sessionToUser(email: string, name?: string): User {
  return {
    id: generateId("user"),
    name: name ?? email.split("@")[0] ?? "Planner",
    email,
    preferredWorkHours: { start: "09:00", end: "17:00" },
    dailyCapacityMinutes: 240,
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    preferredWorkDays: [1, 2, 3, 4, 5],
    onboardingComplete: false,
  };
}

/** Local-only use — no email, no server. Data stays on this device. */
export function createGuestUser(name = "Guest"): User {
  return {
    ...sessionToUser("guest@local.overtime", name),
    name,
    email: "guest@local.overtime",
    onboardingComplete: false,
    isGuest: true,
    authProvider: "guest",
  };
}

export function isGuestUser(user: User | null | undefined): boolean {
  if (!user) return false;
  return user.isGuest === true || user.email === "guest@local.overtime";
}

export async function signInWithEmail(email: string, password: string): Promise<AuthResult> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured()) {
    if (!email.includes("@")) return { user: null, error: "Enter a valid email." };
    if (password.length < 4) return { user: null, error: "Password must be at least 4 characters." };
    return {
      user: {
        ...sessionToUser(email),
        isGuest: false,
        authProvider: "email",
      },
    };
  }

  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return { user: null, error: error.message };
  if (!data.user?.email) return { user: null, error: "Sign in failed." };
  return {
    user: {
      ...sessionToUser(data.user.email, data.user.user_metadata?.name),
      id: data.user.id,
      isGuest: false,
      authProvider: "email",
    },
  };
}

export async function signUpWithEmail(
  email: string,
  password: string,
  name: string,
): Promise<AuthResult> {
  const supabase = getSupabase();
  if (!supabase || !isSupabaseConfigured()) {
    if (!email.includes("@")) return { user: null, error: "Enter a valid email." };
    if (password.length < 4) return { user: null, error: "Password must be at least 4 characters." };
    return { user: { ...sessionToUser(email, name), onboardingComplete: false, isGuest: false, authProvider: "email" } };
  }

  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { name } },
  });
  if (error) return { user: null, error: error.message };
  if (!data.user?.email) return { user: null, error: "Sign up failed." };
  return {
    user: {
      ...sessionToUser(data.user.email, name),
      id: data.user.id,
      isGuest: false,
      authProvider: "email",
    },
  };
}

export async function signOut(): Promise<void> {
  const supabase = getSupabase();
  if (supabase) await supabase.auth.signOut();
}
