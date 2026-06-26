import { useColorScheme } from "react-native";

export const colors = {
  primary: "#6366F1",
  primaryMuted: "#A5B4FC",
  accent: "#64748B",
  success: "#22C55E",
  warning: "#F59E0B",
  danger: "#EF4444",
  light: {
    background: "#F7F6F3",
    surface: "#FFFFFF",
    surfaceMuted: "#F0EEEA",
    surfaceElevated: "#FFFFFF",
    text: "#1A1814",
    textSecondary: "#5C574F",
    textMuted: "#9C968C",
    border: "#E8E4DD",
    borderLight: "#F0EEEA",
  },
  dark: {
    background: "#0F0E0C",
    surface: "#1A1814",
    surfaceMuted: "#252219",
    surfaceElevated: "#1F1D1A",
    text: "#F7F6F3",
    textSecondary: "#B8B2A8",
    textMuted: "#7A746A",
    border: "#2E2A24",
    borderLight: "#252219",
  },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  screen: 20,
} as const;

export const radius = {
  sm: 12,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
} as const;

export const typography = {
  hero: { fontSize: 28, fontWeight: "700" as const, letterSpacing: -0.6 },
  title: { fontSize: 20, fontWeight: "600" as const, letterSpacing: -0.4 },
  body: { fontSize: 16, fontWeight: "400" as const, lineHeight: 24 },
  caption: { fontSize: 14, fontWeight: "400" as const, lineHeight: 20 },
  label: { fontSize: 13, fontWeight: "600" as const, letterSpacing: 0.1 },
};

export const shadows = {
  none: {},
  soft: {
    shadowColor: "#1A1814",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 16,
    elevation: 2,
  },
  card: {
    shadowColor: "#1A1814",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 1,
  },
} as const;

export function useThemeColors() {
  const scheme = useColorScheme();
  const isDark = scheme === "dark";
  return {
    isDark,
    ...colors,
    theme: isDark ? colors.dark : colors.light,
  };
}

export type ThemeColors = ReturnType<typeof useThemeColors>;

export const priorityColors: Record<string, string> = {
  low: "#9C968C",
  medium: "#5C574F",
  high: "#F59E0B",
  urgent: "#EF4444",
};

export const statusColors: Record<string, string> = {
  not_started: "#9C968C",
  scheduled: "#6366F1",
  in_progress: "#6366F1",
  completed: "#22C55E",
  skipped: "#9C968C",
  blocked: "#EF4444",
  postponed: "#F59E0B",
};
