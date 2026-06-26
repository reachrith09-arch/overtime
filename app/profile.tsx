import { router } from "expo-router";
import { ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ProfileButton } from "@/components/ui/ProfileButton";
import { spacing, typography, useThemeColors } from "@/constants/theme";
import { WEEKDAYS } from "@/constants/copy";
import { useUserStore } from "@/store/useUserStore";
import { isGuestUser } from "@/lib/supabase/auth";
import { minutesToLabel } from "@/utils/date";

function ProfileStat({ label, value }: { label: string; value: string }) {
  const { theme } = useThemeColors();
  return (
    <View style={{ flex: 1, minWidth: "45%" }}>
      <Text style={{ ...typography.caption, color: theme.textMuted }}>{label}</Text>
      <Text style={{ ...typography.body, color: theme.text, fontWeight: "600", marginTop: 4 }}>{value}</Text>
    </View>
  );
}

export default function ProfileScreen() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const guest = isGuestUser(user);

  const workDayLabels =
    user?.preferredWorkDays
      .map((d) => WEEKDAYS.find((w) => w.value === d)?.label)
      .filter(Boolean)
      .join(", ") || "—";

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.screen, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: spacing.lg }}>
          <Button label="← Back" variant="ghost" onPress={() => router.back()} />
          <ProfileButton size={44} />
        </View>

        <Text style={{ ...typography.hero, color: theme.text, fontSize: 28 }}>{user?.name ?? "Your profile"}</Text>
        <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.sm }}>
          {guest ? "Local profile on this device" : user?.email}
        </Text>

        <Card variant="hero" style={{ marginTop: spacing.lg }}>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.lg }}>
            <ProfileStat label="Daily capacity" value={minutesToLabel(user?.dailyCapacityMinutes ?? 0)} />
            <ProfileStat
              label="Work hours"
              value={`${user?.preferredWorkHours.start ?? "09:00"} – ${user?.preferredWorkHours.end ?? "17:00"}`}
            />
            <ProfileStat label="Work days" value={workDayLabels} />
            <ProfileStat label="Account" value={guest ? "Guest" : "Signed in"} />
          </View>
        </Card>

        <View style={{ marginTop: spacing.xl, gap: spacing.sm }}>
          <Button label="Edit availability" variant="secondary" onPress={() => router.push("/onboarding/availability")} />
          <Button label="Settings" variant="soft" onPress={() => router.push("/settings")} />
          {!guest ? (
            <Button label="Sync & backup" variant="ghost" onPress={() => router.push("/settings/sync")} />
          ) : null}
        </View>
      </ScrollView>
    </Screen>
  );
}
