import { Pressable, Text, View } from "react-native";
import { radius, typography, useThemeColors } from "@/constants/theme";

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  const { theme, primary } = useThemeColors();

  return (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: theme.surfaceMuted,
        borderRadius: radius.md,
        padding: 4,
      }}
    >
      {options.map((opt) => {
        const selected = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: radius.sm,
              backgroundColor: selected ? theme.surface : "transparent",
              alignItems: "center",
              ...(selected ? { shadowColor: "#000", shadowOpacity: 0.06, shadowRadius: 4, shadowOffset: { width: 0, height: 1 } } : {}),
            }}
          >
            <Text
              style={{
                ...typography.caption,
                fontWeight: selected ? "600" : "500",
                color: selected ? primary : theme.textMuted,
              }}
            >
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}
