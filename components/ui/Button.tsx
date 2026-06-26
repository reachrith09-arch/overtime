import { type ReactNode } from "react";
import { Pressable, Text, View, type PressableProps } from "react-native";
import { radius, useThemeColors, shadows } from "@/constants/theme";

interface ButtonProps extends PressableProps {
  label: string;
  variant?: "primary" | "secondary" | "ghost" | "soft";
  size?: "sm" | "md" | "lg";
  icon?: ReactNode;
}

export function Button({
  label,
  variant = "primary",
  size = "md",
  icon,
  disabled,
  style,
  ...props
}: ButtonProps) {
  const { theme, primary } = useThemeColors();
  const heights = { sm: 44, md: 52, lg: 56 };
  const fontSize = size === "sm" ? 15 : 16;

  const variantStyles = {
    primary: { bg: primary, color: "#FFFFFF", border: "transparent" },
    secondary: { bg: theme.surface, color: theme.text, border: theme.border },
    soft: { bg: `${primary}18`, color: primary, border: `${primary}35` },
    ghost: { bg: "transparent", color: theme.text, border: "transparent" },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      disabled={disabled}
      {...props}
      style={({ pressed, hovered }) => {
        const state = { pressed, hovered };
        const outer = [
          { borderRadius: radius.md, opacity: disabled ? 0.45 : pressed ? 0.88 : 1 },
          variant === "primary" ? shadows.soft : undefined,
          typeof style === "function" ? style(state) : style,
        ].filter(Boolean);
        return outer.length === 1 ? outer[0] : outer;
      }}
    >
      <View
        style={{
          height: heights[size],
          borderRadius: radius.md,
          backgroundColor: variantStyles.bg,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          paddingHorizontal: 22,
          borderWidth: variant === "secondary" || variant === "soft" ? 1 : 0,
          borderColor: variantStyles.border,
        }}
      >
        {icon}
        <Text style={{ color: variantStyles.color, fontSize, fontWeight: "600", letterSpacing: -0.2 }}>
          {label}
        </Text>
      </View>
    </Pressable>
  );
}
