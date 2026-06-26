import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { Screen } from "@/components/ui/Screen";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { WEEKDAYS } from "@/constants/copy";
import { useThemeColors } from "@/constants/theme";
import { useUserStore } from "@/store/useUserStore";

export default function OnboardingAvailability() {
  const { theme, primary } = useThemeColors();
  const updateUser = useUserStore((s) => s.updateUser);
  const user = useUserStore((s) => s.user);
  const [capacity, setCapacity] = useState(String(user?.dailyCapacityMinutes ?? 240));
  const [start, setStart] = useState(user?.preferredWorkHours.start ?? "09:00");
  const [end, setEnd] = useState(user?.preferredWorkHours.end ?? "17:00");
  const [workDays, setWorkDays] = useState<number[]>(user?.preferredWorkDays ?? [1, 2, 3, 4, 5]);

  const toggleDay = (d: number) => {
    setWorkDays((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d].sort()));
  };

  const continueNext = () => {
    updateUser({
      dailyCapacityMinutes: Number(capacity) || 240,
      preferredWorkHours: { start, end },
      preferredWorkDays: workDays.length ? workDays : [1, 2, 3, 4, 5],
    });
    if (user?.onboardingComplete) {
      router.back();
      return;
    }
    router.push("/onboarding/preferences");
  };

  return (
    <Screen>
      <ScrollView contentContainerStyle={{ padding: 24 }}>
        <Text style={{ fontSize: 26, fontWeight: "800", color: theme.text }}>Your availability</Text>
        <Text style={{ color: theme.textSecondary, marginTop: 8 }}>We will schedule tasks within these bounds.</Text>
        <View style={{ gap: 16, marginTop: 24 }}>
          <Input label="Daily capacity (minutes)" value={capacity} onChangeText={setCapacity} keyboardType="numeric" />
          <Input label="Work day starts" value={start} onChangeText={setStart} placeholder="09:00" />
          <Input label="Work day ends" value={end} onChangeText={setEnd} placeholder="17:00" />
          <Text style={{ color: theme.textSecondary, fontWeight: "600" }}>Preferred work days</Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
            {WEEKDAYS.map((d) => {
              const on = workDays.includes(d.value);
              return (
                <Pressable
                  key={d.value}
                  onPress={() => toggleDay(d.value)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 10,
                    borderRadius: 12,
                    backgroundColor: on ? primary : theme.surface,
                    borderWidth: 1,
                    borderColor: on ? primary : theme.border,
                  }}
                >
                  <Text style={{ color: on ? "#fff" : theme.text, fontWeight: "600" }}>{d.label}</Text>
                </Pressable>
              );
            })}
          </View>
          <Button label={user?.onboardingComplete ? "Save" : "Continue"} onPress={continueNext} />
        </View>
      </ScrollView>
    </Screen>
  );
}
