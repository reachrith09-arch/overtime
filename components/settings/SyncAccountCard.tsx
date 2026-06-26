import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { Card } from "@/components/ui/Card";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import { isCloudSyncEnabled } from "@/lib/sync/cloudSync";
import { isGuestUser } from "@/lib/supabase/auth";
import { useUserStore } from "@/store/useUserStore";

export function SyncAccountCard() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const guest = isGuestUser(user);
  const syncLive = isCloudSyncEnabled();

  const statusLabel = syncLive
    ? guest
      ? "Local only — create an account to sync"
      : "Signed in — sync active"
    : "Coming soon";

  const statusColor = syncLive && !guest ? primary : theme.textMuted;

  return (
    <Pressable onPress={() => router.push("/settings/sync")}>
      <Card variant="muted" style={{ marginBottom: spacing.lg }}>
        <View style={{ flexDirection: "row", alignItems: "flex-start", gap: spacing.md }}>
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radius.md,
              backgroundColor: `${primary}14`,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="cloud-outline" size={20} color={primary} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={{ ...typography.body, fontWeight: "500", color: theme.text }}>Sync & backup</Text>
            <Text style={{ ...typography.caption, color: statusColor, marginTop: 4 }}>{statusLabel}</Text>
            <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 6, lineHeight: 18 }}>
              {syncLive
                ? "Sign in with Apple to keep your timeline across devices."
                : "Cloud backup for App Store — available in an upcoming update."}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} style={{ marginTop: 2 }} />
        </View>
      </Card>
    </Pressable>
  );
}
