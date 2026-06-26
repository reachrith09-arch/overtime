import { Pressable, Text, View } from "react-native";
import { radius, typography, useThemeColors } from "@/constants/theme";

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected?: boolean;
  onPress?: () => void;
}) {
  const { theme, primary } = useThemeColors();
  const content = (
    <View
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: radius.pill,
        backgroundColor: selected ? `${primary}18` : theme.surfaceMuted,
        borderWidth: 1,
        borderColor: selected ? `${primary}40` : theme.borderLight,
      }}
    >
      <Text
        style={{
          ...typography.caption,
          fontWeight: selected ? "600" : "500",
          color: selected ? primary : theme.textSecondary,
        }}
      >
        {label}
      </Text>
    </View>
  );

  if (!onPress) return content;
  return <Pressable onPress={onPress}>{content}</Pressable>;
}

export function IconBadge({
  icon,
  color,
  size = 40,
}: {
  icon: React.ReactNode;
  color?: string;
  size?: number;
}) {
  const { primary } = useThemeColors();
  const tint = color ?? primary;
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: radius.md,
        backgroundColor: `${tint}14`,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {icon}
    </View>
  );
}
