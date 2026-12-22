import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { useAppState } from "@/lib/app-state";
import { tick } from "@/lib/haptics";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";

export default function BairroSheet() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { neighborhoods, bairroId, setBairro } = useAppState();
  const options = [{ id: null as string | null, name: "Todos os bairros", detail: "Ver anúncios de qualquer lugar" }].concat(
    neighborhoods.map((n) => ({ id: n.id as string | null, name: n.name, detail: `${n.cityName}/${n.stateCode}` })),
  );
  return (
    <FlatList
      className="bg-background"
      data={options}
      keyExtractor={(item) => item.id ?? "all"}
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={{ paddingHorizontal: space.margin, paddingBottom: insets.bottom + space.margin }}
      renderItem={({ item, index }) => {
        const selected = item.id === bairroId;
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected }}
            onPress={() => {
              tick();
              setBairro(item.id);
              router.back();
            }}
            className="min-h-[64px] flex-row items-center gap-item active:opacity-60"
            style={index > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}
          >
            <View className="flex-1 py-item">
              <Text className={`text-[17px] ${selected ? "font-bold text-primary" : "text-foreground"}`}>{item.name}</Text>
              <Text className="text-[13px] text-muted-foreground">{item.detail}</Text>
            </View>
            {selected ? <SymbolView {...symbolProps("checkmark")} size={20} tintColor={c.primary} /> : null}
          </Pressable>
        );
      }}
    />
  );
}