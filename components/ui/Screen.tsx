import { type ReactNode } from "react";
import { ActivityIndicator, View, type ViewProps } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useThemeColors } from "@/constants/theme";

interface ScreenProps extends ViewProps {
  children?: ReactNode;
  loading?: boolean;
  edges?: ("top" | "bottom" | "left" | "right")[];
}

export function Screen({ children, loading, edges = ["top", "bottom"], style, ...props }: ScreenProps) {
  const { theme, primary } = useThemeColors();

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <SafeAreaView edges={edges} style={[{ flex: 1 }, style]} {...props}>
        {loading ? (
          <View style={{ flex: 1, alignItems: "center", justifyContent: "center" }}>
            <ActivityIndicator size="large" color={primary} />
          </View>
        ) : (
          children
        )}
      </SafeAreaView>
    </View>
  );
}
