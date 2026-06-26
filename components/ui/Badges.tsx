import { Text, View } from "react-native";
import { radius, typography, useThemeColors } from "@/constants/theme";

export function MetaChip({ label }: { label: string }) {
  const { theme } = useThemeColors();
  return (
    <Text style={{ ...typography.caption, color: theme.textMuted }}>{label}</Text>
  );
}

export function MetaRow({ items }: { items: string[] }) {
  const { theme } = useThemeColors();
  const filtered = items.filter(Boolean);
  if (filtered.length === 0) return null;
  return (
    <Text style={{ ...typography.caption, color: theme.textMuted }} numberOfLines={1}>
      {filtered.join("  ·  ")}
    </Text>
  );
}

/** @deprecated use MetaRow for calm UI */
export function PriorityBadge({ priority }: { priority: string }) {
  return <MetaChip label={priority} />;
}

export function EnergyBadge({ energy }: { energy: string }) {
  return <MetaChip label={`${energy} energy`} />;
}

export function StatusBadge({ status }: { status: string }) {
  return <MetaChip label={status.replace(/_/g, " ")} />;
}
