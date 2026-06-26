import * as AppleAuthentication from "expo-apple-authentication";
import { Platform } from "react-native";
import type { User } from "@/types";
import { getSupabase } from "@/lib/supabase/client";
import { isCloudSyncEnabled } from "@/lib/sync/cloudSync";
import type { AuthResult } from "@/lib/supabase/auth";

export function isAppleSignInAvailable(): boolean {
  return Platform.OS === "ios";
}

export async function signInWithApple(existing?: User | null): Promise<AuthResult> {
  if (!isCloudSyncEnabled()) {
    return { user: null, error: "Cloud sync is not enabled yet." };
  }
  if (!isAppleSignInAvailable()) {
    return { user: null, error: "Sign in with Apple is only available on iOS." };
  }

  const available = await AppleAuthentication.isAvailableAsync();
  if (!available) {
    return { user: null, error: "Sign in with Apple is not available on this device." };
  }

  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { user: null, error: "Apple sign-in did not return a token." };
    }

    const supabase = getSupabase();
    if (!supabase) {
      return { user: null, error: "Cloud sync is not configured yet." };
    }

    const { data, error } = await supabase.auth.signInWithIdToken({
      provider: "apple",
      token: credential.identityToken,
    });

    if (error) return { user: null, error: error.message };
    if (!data.user) return { user: null, error: "Sign in failed." };

    const appleName =
      credential.fullName?.givenName && credential.fullName?.familyName
        ? `${credential.fullName.givenName} ${credential.fullName.familyName}`.trim()
        : undefined;

    const email = data.user.email ?? credential.email ?? "apple@privaterelay.appleid.com";
    const name = appleName ?? existing?.name ?? email.split("@")[0] ?? "Planner";

    const user: User = {
      id: data.user.id,
      name,
      email,
      preferredWorkHours: existing?.preferredWorkHours ?? { start: "09:00", end: "17:00" },
      dailyCapacityMinutes: existing?.dailyCapacityMinutes ?? 240,
      timezone: existing?.timezone ?? Intl.DateTimeFormat().resolvedOptions().timeZone,
      preferredWorkDays: existing?.preferredWorkDays ?? [1, 2, 3, 4, 5],
      onboardingComplete: existing?.onboardingComplete ?? true,
      isGuest: false,
      authProvider: "apple",
    };

    return { user };
  } catch (e) {
    if (e && typeof e === "object" && "code" in e && e.code === "ERR_REQUEST_CANCELED") {
      return { user: null, error: undefined };
    }
    return { user: null, error: "Could not sign in with Apple." };
  }
}
