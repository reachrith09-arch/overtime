import { type ReactNode } from "react";
import { View, type ViewProps } from "react-native";
import { radius, useThemeColors, shadows } from "@/constants/theme";

interface CardProps extends ViewProps {
  children: ReactNode;
  variant?: "default" | "muted" | "hero" | "flat";
  padded?: boolean;
}

export function Card({ children, variant = "default", padded = true, style, ...props }: CardProps) {
  const { theme, primary } = useThemeColors();

  const bg =
    variant === "hero" || variant === "default"
      ? theme.surfaceElevated
      : variant === "muted"
        ? theme.surfaceMuted
        : theme.surface;

  const elevated = variant === "default" || variant === "hero";

  return (
    <View
      style={[
        {
          backgroundColor: bg,
          borderRadius: radius.lg,
          padding: padded ? 20 : 0,
          overflow: "hidden",
        },
        elevated ? shadows.card : undefined,
        variant === "hero"
          ? { borderWidth: 1, borderColor: `${primary}20` }
          : variant === "flat"
            ? undefined
            : { borderWidth: 1, borderColor: theme.borderLight },
        style,
      ]}
      {...props}
    >
      {children}
    </View>
  );
}
