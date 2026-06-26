import { router } from "expo-router";
import { Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { useThemeColors } from "@/constants/theme";
import { useUserStore } from "@/store/useUserStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { requestNotificationPermissions } from "@/lib/notifications/scheduler";

export default function OnboardingPreferences() {
  const { theme } = useThemeColors();
  const completeOnboarding = useUserStore((s) => s.completeOnboarding);

  const finish = async () => {
    await requestNotificationPermissions();
    if (!useSettingsStore.getState().notificationsEnabled) {
      useSettingsStore.setState({ notificationsEnabled: true, dailyPlanningReminder: true });
    }
    completeOnboarding();
    router.replace("/dashboard");
  };

  return (
    <Screen>
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: theme.text }}>Almost ready</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 12, lineHeight: 24 }}>
          Overtime can send gentle reminders for focus sessions and daily planning. You can change this anytime in Settings.
        </Text>
        <View style={{ marginTop: 32, gap: 12 }}>
          <Button label="Enable reminders & finish" onPress={finish} />
          <Button
            label="Skip for now"
            variant="ghost"
            onPress={() => {
              completeOnboarding();
              router.replace("/dashboard");
            }}
          />
        </View>
      </View>
    </Screen>
  );
}
