import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View } from "react-native";
import { IconBadge } from "@/components/ui/Chip";
import { COPY } from "@/constants/copy";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";

/** Single home prompt — replaces the old To-do / Timeline / Overthink button row. */
export function OverthinkingPrompt() {
  const { theme, primary } = useThemeColors();

  return (
    <Pressable
      onPress={() => router.push("/overthink")}
      accessibilityRole="button"
      accessibilityLabel={COPY.overthinking}
      style={{
        marginTop: spacing.lg,
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: spacing.lg,
        paddingHorizontal: spacing.md,
        borderRadius: radius.lg,
        backgroundColor: theme.surface,
        borderWidth: 1,
        borderColor: `${primary}30`,
      }}
    >
      <IconBadge size={44} icon={<Ionicons name="leaf-outline" size={22} color={primary} />} />
      <View style={{ flex: 1 }}>
        <Text style={{ ...typography.body, fontWeight: "600", color: theme.text, fontSize: 17 }}>
          {COPY.overthinking}
        </Text>
        <Text style={{ ...typography.caption, color: theme.textSecondary, marginTop: 4, lineHeight: 20 }}>
          Feeling stuck? We'll simplify today and find one easy next step.
        </Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={theme.textMuted} />
    </Pressable>
  );
}
