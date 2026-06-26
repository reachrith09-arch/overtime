import { router } from "expo-router";
import { Alert, ScrollView, Switch, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader, SectionLabel } from "@/components/ui/Typography";
import { spacing, typography, useThemeColors } from "@/constants/theme";
import { useUserStore } from "@/store/useUserStore";
import { useSettingsStore } from "@/store/useSettingsStore";
import { SyncAccountCard } from "@/components/settings/SyncAccountCard";
import { isGuestUser, signOut } from "@/lib/supabase/auth";

function SettingRow({
  label,
  value,
  onToggle,
}: {
  label: string;
  value: boolean;
  onToggle: () => void;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 14,
      }}
    >
      <Text style={{ ...typography.body, color: theme.text }}>{label}</Text>
      <Switch value={value} onValueChange={onToggle} trackColor={{ false: theme.border, true: `${primary}80` }} thumbColor="#fff" />
    </View>
  );
}

export default function SettingsScreen() {
  const { theme } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const logout = useUserStore((s) => s.logout);
  const settings = useSettingsStore();

  const guest = isGuestUser(user);

  const handleLogout = async () => {
    if (!guest) await signOut();
    logout();
    router.replace("/auth/login");
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.screen, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <ScreenHeader title="Settings" />

        <Card variant="muted" style={{ marginBottom: spacing.lg }}>
          <Text style={{ ...typography.body, fontWeight: "500", color: theme.text }}>{user?.name}</Text>
          <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 4 }}>{user?.email}</Text>
          <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: spacing.sm }}>
            {user?.dailyCapacityMinutes} min / day capacity
          </Text>
        </Card>

        <SyncAccountCard />

        <SectionLabel>Preferences</SectionLabel>
        <Card style={{ marginBottom: spacing.lg, paddingVertical: 4 }}>
          <SettingRow label="Notifications" value={settings.notificationsEnabled} onToggle={settings.toggleNotifications} />
          <View style={{ height: 1, backgroundColor: theme.borderLight }} />
          <SettingRow label="Daily reminder" value={settings.dailyPlanningReminder} onToggle={settings.toggleDailyReminder} />
          <View style={{ height: 1, backgroundColor: theme.borderLight }} />
          <SettingRow label="Calendar sync" value={settings.calendarSyncEnabled} onToggle={settings.toggleCalendarSync} />
          <View style={{ height: 1, backgroundColor: theme.borderLight }} />
          <SettingRow label="AI planning" value={settings.aiEnabled} onToggle={settings.toggleAi} />
          <View style={{ height: 1, backgroundColor: theme.borderLight }} />
          <SettingRow label="Reduce motion" value={settings.reduceMotion} onToggle={settings.toggleReduceMotion} />
        </Card>

        <Button label="Open calendar" variant="secondary" onPress={() => router.push("/calendar")} />
        <Button
          label="Export data"
          variant="ghost"
          onPress={() => Alert.alert("Export", "Data export would download your projects and tasks.")}
          style={{ marginTop: spacing.sm }}
        />
        <Button label={guest ? "Start over" : "Sign out"} variant="ghost" onPress={handleLogout} style={{ marginTop: spacing.sm }} />

        <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: spacing.xl, textAlign: "center" }}>
          {guest ? "Using this device only" : "Cloud account linked"}
        </Text>
      </ScrollView>
    </Screen>
  );
}
