import { router } from "expo-router";
import { Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useThemeColors } from "@/constants/theme";

export default function CreateIndex() {
  const { theme } = useThemeColors();
  return (
    <Screen>
      <View style={{ flex: 1, padding: 24 }}>
        <Text style={{ fontSize: 28, fontWeight: "800", color: theme.text }}>Create</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>How would you like to start?</Text>
        <View style={{ gap: 16, marginTop: 32 }}>
          <Card>
            <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text }}>AI goal planner</Text>
            <Text style={{ color: theme.textSecondary, marginTop: 8, lineHeight: 22 }}>
              Describe a goal and we will build milestones, tasks, and microtasks with a realistic timeline.
            </Text>
            <View style={{ marginTop: 16 }}>
              <Button label="Plan with AI" onPress={() => router.push("/create/ai")} />
            </View>
          </Card>
          <Card>
            <Text style={{ fontSize: 18, fontWeight: "700", color: theme.text }}>Manual to-do list</Text>
            <Text style={{ color: theme.textSecondary, marginTop: 8, lineHeight: 22 }}>
              Add tasks yourself and schedule them on your timeline.
            </Text>
            <View style={{ marginTop: 16 }}>
              <Button label="Add manually" variant="secondary" onPress={() => router.push("/create/manual")} />
            </View>
          </Card>
          <Button label="Cancel" variant="ghost" onPress={() => router.back()} />
        </View>
      </View>
    </Screen>
  );
}
