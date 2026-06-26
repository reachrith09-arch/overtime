import { router } from "expo-router";
import { Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { APP_TAGLINE } from "@/constants/copy";
import { useThemeColors } from "@/constants/theme";

export default function OnboardingWelcome() {
  const { theme, primary } = useThemeColors();
  return (
    <Screen>
      <View style={{ flex: 1, padding: 24, justifyContent: "center" }}>
        <Text style={{ fontSize: 32, fontWeight: "800", color: theme.text }}>Welcome to Overtime</Text>
        <Text style={{ color: primary, fontWeight: "600", marginTop: 8 }}>{APP_TAGLINE}</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 16, lineHeight: 24, fontSize: 16 }}>
          We will learn your availability so your timeline feels realistic — not overwhelming.
        </Text>
        <View style={{ marginTop: 40 }}>
          <Button label="Set up my schedule" onPress={() => router.push("/onboarding/availability")} />
        </View>
      </View>
    </Screen>
  );
}
