import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import type { ThemeColors } from "@/theme/colors";

export type BadgeTone = "neutral" | "good" | "warning" | "serious" | "critical" | "info" | "aqua" | "brand";

function toneColors(tone: BadgeTone, colors: ThemeColors) {
  const withAlpha = (hex: string, alpha: string) => hex + alpha;
  switch (tone) {
    case "good":
      return { bg: withAlpha(colors.good, "26"), text: colors.good };
    case "warning":
      return { bg: withAlpha(colors.warning, "33"), text: colors.warningText };
    case "serious":
      return { bg: withAlpha(colors.serious, "33"), text: colors.seriousText };
    case "critical":
      return { bg: withAlpha(colors.critical, "26"), text: colors.critical };
    case "info":
      return { bg: withAlpha(colors.info, "26"), text: colors.info };
    case "aqua":
      return { bg: withAlpha(colors.aqua, "26"), text: colors.aqua };
    case "brand":
      return { bg: withAlpha(colors.brand500, "26"), text: colors.brand500 };
    case "neutral":
    default:
      return { bg: colors.surfaceHover, text: colors.textSecondary };
  }
}

export function Badge({ tone = "neutral", children }: { tone?: BadgeTone; children: React.ReactNode }) {
  const { colors } = useTheme();
  const { bg, text } = toneColors(tone, colors);

  return (
    <View style={[styles.badge, { backgroundColor: bg }]}>
      <Text style={[styles.text, { color: text }]}>{children}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: "flex-start",
    borderRadius: 999,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: { fontSize: 12, fontWeight: "700" },
});
