// Same semantic tokens/values as taobao-admin (see that project's src/index.css) for visual
// consistency across the platform — re-declared here since projects share no code (spec §11).
// Values were validated with the dataviz skill's palette validator against both surfaces.

export interface ThemeColors {
  app: string;
  surface: string;
  surfaceAlt: string;
  surfaceHover: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  borderStrong: string;
  brand400: string;
  brand500: string;
  brand600: string;
  brand700: string;
  good: string;
  warning: string;
  warningText: string;
  serious: string;
  seriousText: string;
  critical: string;
  info: string;
  aqua: string;
  white: string;
}

// Brand/status are mode-invariant (validated against both surfaces) — see index.css comments
// in taobao-admin for the full reasoning (brand-600/700 are darkened specifically so white
// button text clears WCAG AA, independent of which surface sits behind the button).
const shared = {
  brand400: "#ff6f2d",
  brand500: "#f9540a",
  brand600: "#cf4407",
  brand700: "#b83e06",
  good: "#0ca30c",
  warning: "#fab219",
  serious: "#ec835a",
  critical: "#d03b3b",
  white: "#ffffff",
};

export const lightColors: ThemeColors = {
  ...shared,
  app: "#f9f9f7",
  surface: "#ffffff",
  surfaceAlt: "#fcfcfb",
  surfaceHover: "#f3f3f1",
  textPrimary: "#0b0b0b",
  textSecondary: "#52514e",
  textMuted: "#898781",
  border: "#e1e0d9",
  borderStrong: "#c3c2b7",
  warningText: "#7a4a00",
  seriousText: "#8a3010",
  info: "#2a78d6",
  aqua: "#1baf7a",
};

export const darkColors: ThemeColors = {
  ...shared,
  app: "#0d0d0d",
  surface: "#1a1a19",
  surfaceAlt: "#202020",
  surfaceHover: "#282826",
  textPrimary: "#ffffff",
  textSecondary: "#c3c2b7",
  textMuted: "#898781",
  border: "#2c2c2a",
  borderStrong: "#383835",
  warningText: "#fab219",
  seriousText: "#ec835a",
  info: "#3987e5",
  aqua: "#199e70",
};
