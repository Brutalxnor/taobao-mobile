import { StyleSheet, Text, TextInput, TouchableOpacity, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";

export function QuantityStepper({
  value,
  onChange,
  min = 1,
}: {
  value: number;
  onChange: (value: number) => void;
  min?: number;
}) {
  const { colors } = useTheme();

  return (
    <View style={styles.row}>
      <TouchableOpacity
        onPress={() => onChange(Math.max(min, value - 1))}
        style={[styles.button, { borderColor: colors.border }]}
        accessibilityLabel="إنقاص الكمية"
      >
        <Text style={[styles.buttonText, { color: colors.textPrimary }]}>−</Text>
      </TouchableOpacity>
      <TextInput
        value={String(value)}
        onChangeText={(text) => {
          const n = Number(text.replace(/[^0-9]/g, ""));
          onChange(Number.isFinite(n) && n > 0 ? n : min);
        }}
        keyboardType="number-pad"
        style={[styles.input, { borderColor: colors.border, color: colors.textPrimary }]}
      />
      <TouchableOpacity
        onPress={() => onChange(value + 1)}
        style={[styles.button, { borderColor: colors.border }]}
        accessibilityLabel="زيادة الكمية"
      >
        <Text style={[styles.buttonText, { color: colors.textPrimary }]}>+</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  button: {
    width: 36,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  buttonText: { fontSize: 18, fontWeight: "700" },
  input: {
    width: 48,
    height: 36,
    borderRadius: 10,
    borderWidth: 1,
    textAlign: "center",
    fontWeight: "700",
  },
});
