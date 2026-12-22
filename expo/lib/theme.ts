import { DarkTheme, DefaultTheme, type Theme } from "expo-router";
import { colorScheme, useColorScheme } from "nativewind";
import { type ColorValue, DynamicColorIOS, Platform, StyleSheet } from "react-native";

export { innerRadius, radius } from "./radius";

// Spacing steps in pt; the same names as the Tailwind spacing tokens.
export const space = { inline: 4, stack: 8, item: 12, inset: 16, margin: 20, group: 32, pause: 48, hero: 96 } as const;

// One device pixel: the width of every separator line (`border-hairline`, `h-hairline` in classes).
export const hairline = StyleSheet.hairlineWidth;

// Hex mirror of the RGB channels in global.css — change a token in both places.
export const palette = {
  light: {
    background: "#ffffff",
    foreground: "#1c1022",
    card: "#f8f3f9",
    cardForeground: "#1c1022",
    primary: "#d01478",
    primaryForeground: "#ffffff",
    secondary: "#f1e9f3",
    secondaryForeground: "#1c1022",
    muted: "#f1e9f3",
    mutedForeground: "#685b70",
    destructive: "#c4161c",
    destructiveForeground: "#ffffff",
    border: "#e5dce8",
    input: "#f1e9f3",
  },
  dark: {
    background: "#140b19",
    foreground: "#fbf5fd",
    card: "#21142a",
    cardForeground: "#fbf5fd",
    primary: "#ff69b4",
    primaryForeground: "#2a0518",
    secondary: "#2d1c38",
    secondaryForeground: "#fbf5fd",
    muted: "#2d1c38",
    mutedForeground: "#bcacc6",
    destructive: "#ff7070",
    destructiveForeground: "#2a0505",
    border: "#3a2846",
    input: "#2d1c38",
  },
} as const;

export type ColorScheme = keyof typeof palette;
export type ThemeColors = (typeof palette)[ColorScheme];

// NativeWind's store is what `dark:` utilities read, so hook colors and utilities cannot disagree.
export function useAppColorScheme(): ColorScheme {
  return useColorScheme().colorScheme === "dark" ? "dark" : "light";
}

export function useThemeColors(): ThemeColors {
  return palette[useAppColorScheme()];
}

/**
 * A color with a light and a dark value, for style props on every platform (`DynamicColorIOS` throws on Android).
 *
 * iOS swaps it natively when the appearance changes. Android and web return the value for the scheme at the time
 * of the call, so call it while rendering a component that re-renders on a scheme change (one using `useThemeColors`).
 */
export function dynamicColor(light: string, dark: string): ColorValue {
  if (Platform.OS === "ios") return DynamicColorIOS({ light, dark });
  return colorScheme.get() === "dark" ? dark : light;
}

function navigationTheme(scheme: ColorScheme, base: Theme): Theme {
  const colors = palette[scheme];
  return {
    ...base,
    colors: {
      primary: colors.primary,
      background: colors.background,
      card: colors.card,
      text: colors.foreground,
      border: colors.border,
      notification: colors.destructive,
    },
  };
}

export const navigationThemes: Record<ColorScheme, Theme> = {
  light: navigationTheme("light", DefaultTheme),
  dark: navigationTheme("dark", DarkTheme),
};

// PassaVisão: "a vitrine da rua, no bolso". The brand band runs purple to magenta to orange, like a painted shop sign;
// white text sits on it, so every stop stays dark enough for large bold type.
export const brand = {
  gradient: ["#5b21b6", "#c2127a", "#e4501a"] as const,
  purple: "#5b21b6",
  magenta: "#d01478",
  orange: "#e4501a",
  blue: "#1d5fd0",
  onBrand: "#ffffff",
} as const;

// Display face, loaded in app/_layout.tsx; body text stays the system face.
export const fonts = { display: "BricolageGrotesque_800ExtraBold", displayBold: "BricolageGrotesque_700Bold" } as const;

// Depth for what floats or holds the main thing: a faint ring of ink with one low shadow; no shadow in the dark.
export function depth(scheme: ColorScheme) {
  return scheme === "dark"
    ? { borderWidth: StyleSheet.hairlineWidth, borderColor: "rgba(255,255,255,0.10)" }
    : {
        borderWidth: StyleSheet.hairlineWidth,
        borderColor: "rgba(28,16,34,0.07)",
        shadowColor: "#1c1022",
        shadowOpacity: 0.1,
        shadowRadius: 12,
        shadowOffset: { width: 0, height: 4 },
        elevation: 3,
      };
}