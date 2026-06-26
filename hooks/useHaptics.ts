import * as Haptics from "expo-haptics";
import { useCallback } from "react";
import { useSettingsStore } from "@/store/useSettingsStore";

export function useHaptics() {
  const reduceMotion = useSettingsStore((s) => s.reduceMotion);

  const light = useCallback(async () => {
    if (reduceMotion) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  }, [reduceMotion]);

  const medium = useCallback(async () => {
    if (reduceMotion) return;
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  }, [reduceMotion]);

  const success = useCallback(async () => {
    if (reduceMotion) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  }, [reduceMotion]);

  const selection = useCallback(async () => {
    if (reduceMotion) return;
    await Haptics.selectionAsync();
  }, [reduceMotion]);

  return { light, medium, success, selection };
}
