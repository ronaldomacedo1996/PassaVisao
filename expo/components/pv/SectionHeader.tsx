import { Pressable, View } from "react-native";

import { Text } from "@/components/ui/Text";
import { fonts, useThemeColors } from "@/lib/theme";

export function SectionHeader({ title, action }: { title: string; action?: { label: string; onPress: () => void } }) {
  const c = useThemeColors();
  return (
    <View className="flex-row items-center justify-between px-margin pb-stack">
      <Text
        accessibilityRole="header"
        className="flex-1"
        style={{ fontFamily: fonts.display, fontSize: 22, lineHeight: 28, color: c.foreground }}
      >
        {title}
      </Text>
      {action ? (
        <Pressable
          accessibilityRole="button"
          onPress={action.onPress}
          className="min-h-[44px] justify-center pl-inset active:opacity-60"
        >
          <Text className="text-[15px] font-semibold text-primary">{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}