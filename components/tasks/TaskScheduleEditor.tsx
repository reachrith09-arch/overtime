import { format, parseISO } from "date-fns";
import { useState } from "react";
import { Text, TextInput, View } from "react-native";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { spacing, typography, radius, useThemeColors } from "@/constants/theme";
import {
  DURATION_PRESETS,
  TIME_SHIFT_PRESETS,
  patchTaskSchedule,
  shiftTaskStart,
} from "@/lib/scheduling/updateTaskSchedule";
import type { Task } from "@/types";
import { formatTime } from "@/utils/date";

export function TaskScheduleEditor({
  task,
  onSave,
  compact,
}: {
  task: Task;
  onSave: (updated: Task) => void;
  compact?: boolean;
}) {
  const { theme, primary } = useThemeColors();
  const [minutes, setMinutes] = useState(task.estimatedMinutes);
  const [draft, setDraft] = useState(task);

  const applyDuration = (m: number) => {
    setMinutes(m);
    setDraft((prev) => patchTaskSchedule(prev, { estimatedMinutes: m }));
  };

  const applyShift = (delta: number) => {
    setDraft((prev) => shiftTaskStart(prev, delta));
  };

  const save = () => {
    onSave(patchTaskSchedule(task, { scheduledStart: draft.scheduledStart, estimatedMinutes: minutes }));
  };

  return (
    <View style={{ gap: spacing.md }}>
      {!compact ? (
        <Text style={{ ...typography.label, color: theme.textSecondary }}>Duration</Text>
      ) : null}
      <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
        {DURATION_PRESETS.map((m) => (
          <Chip key={m} label={`${m}m`} selected={minutes === m} onPress={() => applyDuration(m)} />
        ))}
      </View>

      {task.scheduledStart ? (
        <>
          <Text style={{ ...typography.label, color: theme.textSecondary, marginTop: compact ? 0 : spacing.sm }}>
            Start time
          </Text>
          <Text style={{ ...typography.body, fontWeight: "600", color: primary }}>
            {draft.scheduledStart ? formatTime(draft.scheduledStart) : "Not scheduled"}
            {draft.scheduledStart ? (
              <Text style={{ ...typography.caption, color: theme.textMuted, fontWeight: "400" }}>
                {"  ·  "}
                {format(parseISO(draft.scheduledStart!), "MMM d")}
              </Text>
            ) : null}
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: spacing.sm }}>
            {TIME_SHIFT_PRESETS.map((preset) => (
              <Chip key={preset.label} label={preset.label} onPress={() => applyShift(preset.minutes)} />
            ))}
          </View>
          <TextInput
            value={draft.scheduledStart ? format(parseISO(draft.scheduledStart), "HH:mm") : ""}
            onChangeText={(text) => {
              const match = /^(\d{1,2}):(\d{2})$/.exec(text.trim());
              if (!match || !draft.scheduledStart) return;
              const h = Math.min(23, parseInt(match[1]!, 10));
              const min = Math.min(59, parseInt(match[2]!, 10));
              const base = parseISO(draft.scheduledStart);
              base.setHours(h, min, 0, 0);
              setDraft((prev) => patchTaskSchedule(prev, { scheduledStart: base.toISOString() }));
            }}
            placeholder="HH:mm (24h)"
            placeholderTextColor={theme.textMuted}
            keyboardType="numbers-and-punctuation"
            style={{
              backgroundColor: theme.surfaceMuted,
              borderRadius: radius.md,
              paddingHorizontal: spacing.md,
              height: 44,
              color: theme.text,
              fontSize: 16,
              borderWidth: 1,
              borderColor: theme.borderLight,
            }}
          />
        </>
      ) : null}

      <Button label="Save time" onPress={save} size={compact ? "sm" : "md"} />
    </View>
  );
}
