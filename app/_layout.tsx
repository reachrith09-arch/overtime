import "../global.css";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { useAppBootstrap } from "@/hooks/useAppBootstrap";
import { Screen } from "@/components/ui/Screen";

export default function RootLayout() {
  const { ready } = useAppBootstrap();

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <StatusBar style="auto" />
      {!ready ? (
        <Screen loading />
      ) : (
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: "transparent" } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="auth/login" />
          <Stack.Screen name="auth/signup" />
          <Stack.Screen name="onboarding/index" />
          <Stack.Screen name="onboarding/availability" />
          <Stack.Screen name="onboarding/preferences" />
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="timeline/[projectId]" options={{ presentation: "card" }} />
          <Stack.Screen name="projects/[projectId]" options={{ presentation: "card" }} />
          <Stack.Screen name="task/[taskId]" options={{ presentation: "modal" }} />
          <Stack.Screen name="create/index" options={{ presentation: "modal" }} />
          <Stack.Screen name="create/manual" options={{ presentation: "modal" }} />
          <Stack.Screen name="create/ai" options={{ presentation: "modal" }} />
          <Stack.Screen name="overthink/index" options={{ presentation: "modal" }} />
          <Stack.Screen name="focus/index" options={{ presentation: "modal" }} />
          <Stack.Screen name="calendar/index" options={{ presentation: "card" }} />
          <Stack.Screen name="settings/sync" options={{ presentation: "card" }} />
          <Stack.Screen name="profile" options={{ presentation: "card" }} />
        </Stack>
      )}
    </GestureHandlerRootView>
  );
}
