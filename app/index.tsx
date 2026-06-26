import { Redirect } from "expo-router";
import { useUserStore } from "@/store/useUserStore";

export default function Index() {
  const user = useUserStore((s) => s.user);
  const isAuthenticated = useUserStore((s) => s.isAuthenticated);

  if (!isAuthenticated || !user) {
    return <Redirect href="/auth/login" />;
  }
  if (!user.onboardingComplete) {
    return <Redirect href="/onboarding" />;
  }
  return <Redirect href="/dashboard" />;
}
