import { createContext, useContext, useMemo } from "react";
import { useColorScheme as useSystemColorScheme } from "react-native";
import { useThemeStore } from "@/store/themeStore";
import { darkColors, lightColors, type ThemeColors } from "./colors";

interface ThemeContextValue {
  colors: ThemeColors;
  scheme: "light" | "dark";
  preference: "light" | "dark" | "system";
  setPreference: (pref: "light" | "dark" | "system") => void;
  toggle: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useSystemColorScheme();
  const preference = useThemeStore((s) => s.theme);
  const setTheme = useThemeStore((s) => s.setTheme);

  // RN's ColorSchemeName also includes "unspecified" (some Android configs) and null —
  // both fall back to light, same as a missing preference would.
  const scheme: "light" | "dark" = preference === "system" ? (systemScheme === "dark" ? "dark" : "light") : preference;
  const colors = scheme === "dark" ? darkColors : lightColors;

  const value = useMemo<ThemeContextValue>(
    () => ({
      colors,
      scheme,
      preference,
      setPreference: setTheme,
      toggle: () => setTheme(scheme === "dark" ? "light" : "dark"),
    }),
    [colors, scheme, preference, setTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}
