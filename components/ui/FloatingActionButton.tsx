import { Ionicons } from "@expo/vector-icons";
import { Pressable, Text, View } from "react-native";
import { useThemeColors, shadows } from "@/constants/theme";

export function FloatingActionButton({
  onPress,
  icon = "add",
  label,
}: {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  label?: string;
}) {
  const { primary } = useThemeColors();
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label ?? "Create"}
      style={({ pressed }) => [
        {
          position: "absolute",
          right: 20,
          bottom: 20,
          backgroundColor: primary,
          width: 56,
          height: 56,
          borderRadius: 28,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.9 : 1,
        },
        shadows.soft,
      ]}
    >
      <Ionicons name={icon} size={28} color="#fff" />
    </Pressable>
  );
}

export function BottomSheet({
  visible,
  onClose,
  title,
  children,
}: {
  visible: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const { theme } = useThemeColors();
  if (!visible) return null;
  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        backgroundColor: "rgba(0,0,0,0.4)",
        justifyContent: "flex-end",
      }}
    >
      <Pressable style={{ flex: 1 }} onPress={onClose} accessibilityLabel="Close" />
      <View
        style={{
          backgroundColor: theme.surface,
          borderTopLeftRadius: 24,
          borderTopRightRadius: 24,
          padding: 20,
          maxHeight: "70%",
        }}
      >
        <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text, marginBottom: 12 }}>
          {title}
        </Text>
        {children}
      </View>
    </View>
  );
}
