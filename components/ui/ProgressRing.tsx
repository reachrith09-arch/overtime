import Svg, { Circle } from "react-native-svg";
import { Text, View } from "react-native";
import Animated, { useAnimatedProps, useSharedValue, withTiming } from "react-native-reanimated";
import { useEffect } from "react";
import { useThemeColors } from "@/constants/theme";
import { useSettingsStore } from "@/store/useSettingsStore";

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

export function ProgressRing({
  progress,
  size = 80,
  stroke = 8,
  label,
}: {
  progress: number;
  size?: number;
  stroke?: number;
  label?: string;
}) {
  const { primary, theme } = useThemeColors();
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);
  const animated = useSharedValue(0);
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;

  useEffect(() => {
    animated.value = reduceMotion ? progress : withTiming(progress, { duration: 800 });
  }, [progress, reduceMotion, animated]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - animated.value / 100),
  }));

  return (
    <View style={{ alignItems: "center", justifyContent: "center", width: size, height: size }}>
      <Svg width={size} height={size}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.border}
          strokeWidth={stroke}
          fill="none"
        />
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={primary}
          strokeWidth={stroke}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <View style={{ position: "absolute", alignItems: "center" }}>
        <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text }}>{Math.round(progress)}%</Text>
        {label ? (
          <Text style={{ fontSize: 10, color: theme.textSecondary }}>{label}</Text>
        ) : null}
      </View>
    </View>
  );
}
