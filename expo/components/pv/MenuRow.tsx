import { SymbolView } from "expo-symbols";
import { Pressable, View } from "react-native";
import type { SFSymbol } from "sf-symbols-typescript";

import { Text } from "@/components/ui/Text";
import { symbolProps } from "@/lib/symbols";
import { hairline, useThemeColors } from "@/lib/theme";

interface MenuRowProps {
  icon: SFSymbol;
  label: string;
  detail?: string;
  onPress: () => void;
  first?: boolean;
  destructive?: boolean;
}

/** A row of a plain list that opens something. */
export function MenuRow({ icon, label, detail, onPress, first, destructive }: MenuRowProps) {
  const c = useThemeColors();
  return (
    <Pressable accessibilityRole="button" onPress={onPress} className="min-h-[56px] flex-row items-center gap-item active:opacity-60">
      <SymbolView {...symbolProps(icon)} size={22} tintColor={destructive ? c.destructive : c.primary} />
      <View
        className="min-h-[56px] flex-1 flex-row items-center gap-stack"
        style={first ? undefined : { borderTopWidth: hairline, borderTopColor: c.border }}
      >
        <View className="flex-1 py-stack">
          <Text className={`text-[17px] ${destructive ? "text-destructive" : "text-foreground"}`}>{label}</Text>
          {detail ? <Text className="text-[13px] text-muted-foreground">{detail}</Text> : null}
        </View>
        {destructive ? null : <SymbolView {...symbolProps("chevron.right")} size={14} tintColor={c.mutedForeground} />}
      </View>
    </Pressable>
  );
}