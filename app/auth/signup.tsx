import { router } from "expo-router";
import { useState } from "react";
import { Alert, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useThemeColors } from "@/constants/theme";
import { signUpWithEmail } from "@/lib/supabase/auth";
import { useUserStore } from "@/store/useUserStore";
import { useHaptics } from "@/hooks/useHaptics";

export default function SignupScreen() {
  const { theme } = useThemeColors();
  const setUser = useUserStore((s) => s.setUser);
  const { medium } = useHaptics();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const onSignup = async () => {
    setLoading(true);
    const result = await signUpWithEmail(email.trim(), password, name.trim());
    setLoading(false);
    if (result.error) {
      Alert.alert("Sign up", result.error);
      return;
    }
    await medium();
    setUser(result.user);
    router.replace("/onboarding");
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: theme.text }}>Create account</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>Let us set up your planning profile.</Text>
        <View style={{ gap: 16, marginTop: 28 }}>
          <Input label="Name" value={name} onChangeText={setName} placeholder="Alex" />
          <Input label="Email" value={email} onChangeText={setEmail} placeholder="you@email.com" keyboardType="email-address" autoCapitalize="none" />
          <Input label="Password" value={password} onChangeText={setPassword} placeholder="••••••••" secureTextEntry />
          <Button label={loading ? "Creating…" : "Continue"} onPress={onSignup} disabled={loading} />
          <Button label="Back to sign in" variant="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </Screen>
  );
}
