import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/Typography";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import { SYNC_BENEFITS, isCloudSyncEnabled } from "@/lib/sync/cloudSync";
import { migrateLocalDataToCloud } from "@/lib/sync/migrateLocalToCloud";
import { signInWithApple, isAppleSignInAvailable } from "@/lib/supabase/appleAuth";
import { isGuestUser, signInWithEmail } from "@/lib/supabase/auth";
import { useUserStore } from "@/store/useUserStore";
import { useHaptics } from "@/hooks/useHaptics";

export default function SyncSettingsScreen() {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const setUser = useUserStore((s) => s.setUser);
  const { medium, success } = useHaptics();
  const syncLive = isCloudSyncEnabled();
  const guest = isGuestUser(user);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onAppleSignIn = async () => {
    setLoading(true);
    const result = await signInWithApple(user);
    setLoading(false);
    if (result.error) {
      Alert.alert("Sign in", result.error);
      return;
    }
    if (!result.user) return;
    await success();
    setUser(result.user);
    const migration = await migrateLocalDataToCloud(result.user);
    Alert.alert("Account linked", migration.message, [{ text: "OK", onPress: () => router.back() }]);
  };

  const onEmailSignIn = async () => {
    setLoading(true);
    const result = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (result.error) {
      Alert.alert("Sign in", result.error);
      return;
    }
    if (!result.user) return;
    await medium();
    const merged = {
      ...result.user,
      preferredWorkHours: user?.preferredWorkHours ?? result.user.preferredWorkHours,
      dailyCapacityMinutes: user?.dailyCapacityMinutes ?? result.user.dailyCapacityMinutes,
      preferredWorkDays: user?.preferredWorkDays ?? result.user.preferredWorkDays,
      onboardingComplete: user?.onboardingComplete ?? result.user.onboardingComplete,
    };
    setUser(merged);
    const migration = await migrateLocalDataToCloud(merged);
    Alert.alert("Account linked", migration.message, [{ text: "OK", onPress: () => router.back() }]);
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: spacing.screen, paddingBottom: 48 }} showsVerticalScrollIndicator={false}>
        <Button label="← Back" variant="ghost" onPress={() => router.back()} />
        <ScreenHeader
          title="Sync & backup"
          subtitle={
            syncLive
              ? "Keep your timeline when you switch devices."
              : "Planned for App Store — your data stays on this device for now."
          }
        />

        <Card variant="muted" style={{ marginBottom: spacing.lg }}>
          {SYNC_BENEFITS.map((line) => (
            <View key={line} style={{ flexDirection: "row", gap: spacing.sm, marginBottom: spacing.sm }}>
              <Text style={{ color: primary }}>·</Text>
              <Text style={{ ...typography.body, color: theme.textSecondary, flex: 1, lineHeight: 22 }}>{line}</Text>
            </View>
          ))}
        </Card>

        {!syncLive ? (
          <Card variant="hero">
            <View
              style={{
                alignSelf: "flex-start",
                backgroundColor: `${primary}18`,
                paddingHorizontal: 10,
                paddingVertical: 4,
                borderRadius: radius.pill,
                marginBottom: spacing.sm,
              }}
            >
              <Text style={{ ...typography.label, color: primary, fontSize: 11 }}>Coming soon</Text>
            </View>
            <Text style={{ ...typography.body, color: theme.textSecondary, lineHeight: 22 }}>
              Sign in with Apple and cloud backup will arrive in a future update. You can keep using Overtime locally with
              no account required.
            </Text>
            <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: spacing.md, lineHeight: 18 }}>
              To enable early: set EXPO_PUBLIC_CLOUD_SYNC_ENABLED=1 in .env, configure Supabase + Apple Sign In, then rebuild
              the app.
            </Text>
          </Card>
        ) : guest ? (
          <View style={{ gap: spacing.md }}>
            <Text style={{ ...typography.label, color: theme.textMuted }}>Create account to sync</Text>
            {Platform.OS === "ios" && isAppleSignInAvailable() ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={14}
                style={{ width: "100%", height: 50 }}
                onPress={onAppleSignIn}
              />
            ) : null}
            <Text style={{ ...typography.caption, color: theme.textMuted, textAlign: "center" }}>or use email</Text>
            <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" />
            <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry />
            <Button label={loading ? "Linking…" : "Link account"} onPress={onEmailSignIn} disabled={loading} />
          </View>
        ) : (
          <Card variant="hero">
            <Text style={{ ...typography.body, fontWeight: "500", color: theme.text }}>Account linked</Text>
            <Text style={{ ...typography.caption, color: theme.textMuted, marginTop: 4 }}>{user?.email}</Text>
            <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.md, lineHeight: 22 }}>
              Your profile is connected. Full project sync will upload your local timelines automatically in a future
              update.
            </Text>
          </Card>
        )}
      </ScrollView>
    </Screen>
  );
}
