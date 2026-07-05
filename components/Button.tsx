import { ActivityIndicator, Pressable, PressableProps, StyleSheet, Text } from "react-native";
import { useTheme } from "@/theme/ThemeProvider";
import type { ThemeColors } from "@/theme/colors";

type Variant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends Omit<PressableProps, "style"> {
  label: string;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  fullWidth?: boolean;
}

const SIZE_PADDING: Record<Size, { v: number; h: number; font: number }> = {
  sm: { v: 8, h: 14, font: 13 },
  md: { v: 12, h: 18, font: 15 },
  lg: { v: 15, h: 22, font: 16 },
};

// brand-600/700 (not 500) for solid fills — validated for >=4.5:1 with white text;
// brand-500 alone is the accent used for text/icons/links (see theme/colors.ts).
function variantStyle(variant: Variant, colors: ThemeColors) {
  switch (variant) {
    case "primary":
      return { bg: colors.brand600, text: colors.white, border: "transparent" };
    case "secondary":
      return { bg: colors.textPrimary, text: colors.app, border: "transparent" };
    case "outline":
      return { bg: "transparent", text: colors.textPrimary, border: colors.border };
    case "ghost":
      return { bg: "transparent", text: colors.textSecondary, border: "transparent" };
    case "danger":
      return { bg: colors.critical, text: colors.white, border: "transparent" };
  }
}

export function Button({
  label,
  variant = "primary",
  size = "md",
  loading,
  fullWidth,
  disabled,
  ...props
}: ButtonProps) {
  const { colors } = useTheme();
  const v = variantStyle(variant, colors);
  const pad = SIZE_PADDING[size];
  const isDisabled = disabled || loading;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: isDisabled }}
      disabled={isDisabled}
      style={({ pressed }) => [
        styles.base,
        {
          backgroundColor: v.bg,
          borderColor: v.border,
          borderWidth: v.border === "transparent" ? 0 : 1,
          paddingVertical: pad.v,
          paddingHorizontal: pad.h,
          opacity: isDisabled ? 0.5 : pressed ? 0.85 : 1,
          alignSelf: fullWidth ? "stretch" : "flex-start",
        },
      ]}
      {...props}
    >
      {loading && <ActivityIndicator size="small" color={v.text} style={styles.spinner} />}
      <Text style={[styles.label, { color: v.text, fontSize: pad.font }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
  },
  label: {
    fontWeight: "700",
    textAlign: "center",
  },
  spinner: {
    marginEnd: 8,
  },
});
