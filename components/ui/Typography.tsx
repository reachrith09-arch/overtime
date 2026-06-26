import { Text, View, type TextProps, type ViewProps } from "react-native";
import { spacing, typography, useThemeColors } from "@/constants/theme";

export function ScreenHeader({
  eyebrow,
  title,
  subtitle,
  style,
  compact,
}: {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  style?: ViewProps["style"];
  compact?: boolean;
}) {
  const { theme, primary } = useThemeColors();
  return (
    <View style={[{ marginBottom: compact ? spacing.md : spacing.lg }, style]}>
      {eyebrow ? (
        <Text style={{ ...typography.label, color: primary, marginBottom: spacing.xs }}>{eyebrow}</Text>
      ) : null}
      <Text style={{ ...typography.hero, color: theme.text, fontSize: compact ? 24 : 28 }}>{title}</Text>
      {subtitle ? (
        <Text
          style={{
            ...typography.caption,
            color: theme.textSecondary,
            marginTop: spacing.sm,
            lineHeight: 22,
            maxWidth: 340,
          }}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

export function SectionLabel({ children, style }: { children: string; style?: TextProps["style"] }) {
  const { theme } = useThemeColors();
  return (
    <Text
      style={[
        {
          ...typography.label,
          color: theme.textSecondary,
          marginBottom: spacing.md,
        },
        style,
      ]}
    >
      {children}
    </Text>
  );
}

export function Body({ children, muted, style }: { children: string; muted?: boolean; style?: TextProps["style"] }) {
  const { theme } = useThemeColors();
  return (
    <Text style={[{ ...typography.body, color: muted ? theme.textSecondary : theme.text }, style]}>{children}</Text>
  );
}
