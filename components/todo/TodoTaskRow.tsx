import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";

export function TodoTaskRow({
  index,
  title,
  onRemove,
}: {
  index: number;
  title: string;
  onRemove?: () => void;
}) {
  const { theme, primary } = useThemeColors();

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: spacing.md,
        paddingVertical: 12,
        paddingHorizontal: 4,
      }}
    >
      <View
        style={{
          width: 28,
          height: 28,
          borderRadius: 14,
          backgroundColor: `${primary}12`,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ fontSize: 12, fontWeight: "600", color: primary }}>{index}</Text>
      </View>
      <Text style={{ ...typography.body, color: theme.text, flex: 1, lineHeight: 22 }} numberOfLines={2}>
        {title}
      </Text>
      {onRemove ? (
        <Pressable
          onPress={onRemove}
          hitSlop={12}
          accessibilityLabel={`Remove ${title}`}
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: theme.surfaceMuted,
          }}
        >
          <Ionicons name="close" size={16} color={theme.textMuted} />
        </Pressable>
      ) : null}
    </View>
  );
}
