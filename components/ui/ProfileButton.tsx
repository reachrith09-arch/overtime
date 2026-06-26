import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { Pressable, Text, View, type ViewStyle } from "react-native";
import { radius, typography, useThemeColors } from "@/constants/theme";
import { useUserStore } from "@/store/useUserStore";

function profileInitial(name?: string | null): string {
  const trimmed = name?.trim();
  if (!trimmed) return "?";
  return trimmed.charAt(0).toUpperCase();
}

export function ProfileButton({ style, size = 40 }: { style?: ViewStyle; size?: number }) {
  const { theme, primary } = useThemeColors();
  const user = useUserStore((s) => s.user);
  const initial = profileInitial(user?.name);

  return (
    <Pressable
      onPress={() => router.push("/profile")}
      accessibilityRole="button"
      accessibilityLabel="Open profile"
      hitSlop={8}
      style={({ pressed }) => [
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: `${primary}18`,
          borderWidth: 1.5,
          borderColor: `${primary}35`,
          alignItems: "center",
          justifyContent: "center",
          opacity: pressed ? 0.75 : 1,
        },
        style,
      ]}
    >
      {user?.name ? (
        <Text style={{ ...typography.label, color: primary, fontSize: size * 0.38, fontWeight: "700" }}>
          {initial}
        </Text>
      ) : (
        <Ionicons name="person-outline" size={size * 0.48} color={primary} />
      )}
    </Pressable>
  );
}

export function ProfileButtonRow({ style }: { style?: ViewStyle }) {
  return (
    <View style={[{ alignItems: "flex-end" }, style]}>
      <ProfileButton />
    </View>
  );
}
