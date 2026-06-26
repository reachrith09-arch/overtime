import { Text, TextInput, View } from "react-native";
import { radius, typography, useThemeColors } from "@/constants/theme";

interface InputProps {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  secureTextEntry?: boolean;
  keyboardType?: "default" | "email-address" | "numeric";
  autoCapitalize?: "none" | "sentences" | "words";
}

export function Input({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType = "default",
  autoCapitalize = "sentences",
}: InputProps) {
  const { theme } = useThemeColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={{ ...typography.caption, color: theme.textMuted }}>{label}</Text>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize={autoCapitalize}
        style={{
          backgroundColor: theme.surfaceMuted,
          borderRadius: radius.md,
          paddingHorizontal: 16,
          height: 50,
          color: theme.text,
          fontSize: 16,
        }}
      />
    </View>
  );
}

export function TextArea({
  label,
  value,
  onChangeText,
  placeholder,
}: {
  label?: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
}) {
  const { theme } = useThemeColors();
  return (
    <View style={{ gap: 6 }}>
      {label ? (
        <Text style={{ ...typography.caption, color: theme.textMuted }}>{label}</Text>
      ) : null}
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={theme.textMuted}
        multiline
        textAlignVertical="top"
        style={{
          backgroundColor: theme.surfaceMuted,
          borderRadius: radius.md,
          paddingHorizontal: 16,
          paddingVertical: 14,
          minHeight: 100,
          color: theme.text,
          fontSize: 16,
          lineHeight: 22,
        }}
      />
    </View>
  );
}
