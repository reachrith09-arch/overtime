import * as AppleAuthentication from "expo-apple-authentication";
import { router } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { APP_NAME, APP_TAGLINE } from "@/constants/copy";
import { spacing, typography, useThemeColors } from "@/constants/theme";
import { createGuestUser, signInWithEmail } from "@/lib/supabase/auth";
import { isAppleSignInAvailable, signInWithApple } from "@/lib/supabase/appleAuth";
import { isCloudSyncEnabled } from "@/lib/sync/cloudSync";
import { migrateLocalDataToCloud } from "@/lib/sync/migrateLocalToCloud";
import { isSupabaseConfigured } from "@/lib/supabase/client";
import { useUserStore } from "@/store/useUserStore";
import { useHaptics } from "@/hooks/useHaptics";

export default function LoginScreen() {
  const { theme, primary } = useThemeColors();
  const setUser = useUserStore((s) => s.setUser);
  const { medium, success } = useHaptics();
  const syncEnabled = isCloudSyncEnabled();
  const cloudAuth = isSupabaseConfigured();
  const [showSignIn, setShowSignIn] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const getStarted = async () => {
    await medium();
    setUser(createGuestUser());
    router.replace("/onboarding");
  };

  const onAppleSignIn = async () => {
    setLoading(true);
    const result = await signInWithApple();
    setLoading(false);
    if (result.error) {
      Alert.alert("Sign in", result.error);
      return;
    }
    if (!result.user) return;
    await success();
    setUser(result.user);
    await migrateLocalDataToCloud(result.user);
    router.replace(result.user.onboardingComplete ? "/dashboard" : "/onboarding");
  };

  const onLogin = async () => {
    setLoading(true);
    const result = await signInWithEmail(email.trim(), password);
    setLoading(false);
    if (result.error) {
      Alert.alert("Sign in", result.error);
      return;
    }
    await medium();
    setUser(result.user);
    router.replace(result.user?.onboardingComplete ? "/dashboard" : "/onboarding");
  };

  return (
    <Screen>
      <ScrollView
        contentContainerStyle={{ padding: spacing.screen, flexGrow: 1, justifyContent: "center" }}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <Text style={{ ...typography.hero, color: theme.text }}>{APP_NAME}</Text>
        <Text style={{ ...typography.caption, color: primary, marginTop: spacing.xs }}>{APP_TAGLINE}</Text>
        <Text style={{ ...typography.body, color: theme.textSecondary, marginTop: spacing.md, lineHeight: 22 }}>
          Turn your to-do list into a calm, realistic schedule. Everything stays on this device.
        </Text>

        {!showSignIn || !cloudAuth ? (
          <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
            <Button label="Get started" onPress={getStarted} />
            {syncEnabled && Platform.OS === "ios" && isAppleSignInAvailable() ? (
              <AppleAuthentication.AppleAuthenticationButton
                buttonType={AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN}
                buttonStyle={AppleAuthentication.AppleAuthenticationButtonStyle.BLACK}
                cornerRadius={14}
                style={{ width: "100%", height: 50 }}
                onPress={onAppleSignIn}
              />
            ) : null}
            {syncEnabled ? (
              <Button label="Sign in with account" variant="ghost" onPress={() => setShowSignIn(true)} />
            ) : cloudAuth ? (
              <Pressable onPress={() => setShowSignIn(true)} style={{ paddingVertical: spacing.sm }}>
                <Text style={{ ...typography.caption, color: theme.textMuted, textAlign: "center" }}>
                  Optional: sign in with email (Supabase configured)
                </Text>
              </Pressable>
            ) : (
              <Pressable onPress={() => setShowSignIn(true)} style={{ paddingVertical: spacing.sm }}>
                <Text style={{ ...typography.caption, color: theme.textMuted, textAlign: "center" }}>
                  Optional: use email sign-in (demo — any email, 4+ char password)
                </Text>
              </Pressable>
            )}
          </View>
        ) : null}

        {showSignIn ? (
          <View style={{ gap: spacing.md, marginTop: spacing.xl }}>
            <Text style={{ ...typography.label, color: theme.textMuted }}>Sign in</Text>
            <Input
              label="Email"
              value={email}
              onChangeText={setEmail}
              placeholder="you@email.com"
              keyboardType="email-address"
              autoCapitalize="none"
            />
            <Input
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry
            />
            <Button label={loading ? "Signing in…" : "Continue"} onPress={onLogin} disabled={loading} />
            <Button label="Back" variant="ghost" onPress={() => setShowSignIn(false)} />
          </View>
        ) : null}
      </ScrollView>
    </Screen>
  );
}
