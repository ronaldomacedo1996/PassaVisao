import { Text } from "@/components/ui/Text";
import { fonts, useThemeColors } from "@/lib/theme";

/** The large title a tab's root screen opens with, in the display face. */
export function ScreenTitle({ children }: { children: string }) {
  const c = useThemeColors();
  return (
    <Text
      accessibilityRole="header"
      style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: c.foreground }}
    >
      {children}
    </Text>
  );
}