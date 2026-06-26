import { Ionicons } from "@expo/vector-icons";
import { Text, View } from "react-native";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";

export function EmptyState({
  icon = "leaf-outline",
  title,
  body,
  action,
}: {
  icon?: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  action?: React.ReactNode;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <View style={{ alignItems: "center", paddingVertical: spacing.xl, paddingHorizontal: spacing.lg, gap: spacing.sm }}>
      <View
        style={{
          width: 64,
          height: 64,
          borderRadius: radius.xl,
          backgroundColor: `${primary}10`,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing.sm,
        }}
      >
        <Ionicons name={icon} size={28} color={primary} />
      </View>
      <Text style={{ ...typography.title, color: theme.text, textAlign: "center" }}>{title}</Text>
      <Text
        style={{
          ...typography.body,
          color: theme.textSecondary,
          textAlign: "center",
          lineHeight: 24,
          maxWidth: 280,
        }}
      >
        {body}
      </Text>
      {action ? <View style={{ marginTop: spacing.md }}>{action}</View> : null}
    </View>
  );
}

export function LoadingState({ message = "Building your timeline…" }: { message?: string }) {
  const { theme, primary } = useThemeColors();
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", padding: spacing.xxl, gap: spacing.lg }}>
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          borderWidth: 3,
          borderColor: `${primary}20`,
          borderTopColor: primary,
        }}
      />
      <Text style={{ ...typography.body, color: theme.textSecondary, textAlign: "center" }}>{message}</Text>
    </View>
  );
}
