import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Linking, Pressable, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import type { SFSymbol } from "sf-symbols-typescript";

import { Chip } from "@/components/pv/Chip";
import { Notice } from "@/components/pv/Notice";
import { Text } from "@/components/ui/Text";
import { getCommunity, type GetCommunityOutput } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { hairline, radius, space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

export interface DirectoryEntry {
  id: string;
  name: string;
  /** What the filter chips group by: a shop's segment or a professional's trade. */
  group: string;
  description: string;
  lines: string[];
  imageUrl: string | null;
  whatsappUrl: string | null;
  isDemo: boolean;
}

interface Props {
  name: string;
  icon: SFSymbol;
  pick: (data: GetCommunityOutput) => DirectoryEntry[];
  empty: { title: string; body: string };
}

/** The neighborhood's shops or professionals: one row each, filtered by segment and by neighborhood. */
export function DirectoryScreen({ name, icon, pick, empty }: Props) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { bairro, bairroId } = useAppState();
  const [onlyBairro, setOnlyBairro] = useState(true);
  const [group, setGroup] = useState<string | null>(null);
  const place = onlyBairro ? bairroId : null;
  const directory = useLoad(() => getCommunity(place ? { neighborhoodId: place } : {}), `${name}:${place ?? "all"}`);
  const all = directory.data ? pick(directory.data) : [];
  const groups = [...new Set(all.map((entry) => entry.group))].sort();
  const entries = group ? all.filter((entry) => entry.group === group) : all;

  const header = (
    <View className="gap-stack pb-stack">
      {bairro ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
          <Chip label={`Em ${bairro.name}`} selected={onlyBairro} onPress={() => setOnlyBairro(true)} />
          <Chip label="Todos os bairros" selected={!onlyBairro} onPress={() => setOnlyBairro(false)} />
        </ScrollView>
      ) : null}
      {groups.length > 1 ? (
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}>
          <Chip label="Todos" selected={group === null} onPress={() => setGroup(null)} />
          {groups.map((item) => (
            <Chip key={item} label={item} selected={group === item} onPress={() => setGroup(group === item ? null : item)} />
          ))}
        </ScrollView>
      ) : null}
    </View>
  );

  return (
    <FlatList
      className="bg-background"
      data={entries}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      ListHeaderComponent={header}
      contentContainerStyle={[readable, { paddingTop: space.inset, paddingBottom: insets.bottom + space.group }]}
      refreshControl={<RefreshControl refreshing={directory.refreshing} onRefresh={directory.reload} tintColor={c.primary} />}
      ListEmptyComponent={
        directory.state === "error" ? (
          <Notice title="Não deu para carregar" body="Confira sua internet e tente de novo." action={{ label: "Tentar de novo", onPress: directory.reload }} />
        ) : directory.state === "ready" ? (
          <Notice title={empty.title} body={empty.body} />
        ) : (
          <View className="gap-item px-margin">
            <View className="h-[96px] rounded-card bg-muted" />
            <View className="h-[96px] rounded-card bg-muted" />
          </View>
        )
      }
      renderItem={({ item, index }) => (
        <View
          className="mx-margin flex-row gap-item py-inset"
          style={index > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}
        >
          <View
            style={{ width: 88, height: 88, borderRadius: radius.control, borderWidth: hairline, borderColor: c.border }}
            className="items-center justify-center overflow-hidden bg-muted"
          >
            {item.imageUrl ? (
              <Image source={{ uri: item.imageUrl }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={200} />
            ) : (
              <SymbolView {...symbolProps(icon)} size={28} tintColor={c.mutedForeground} />
            )}
          </View>
          <View className="flex-1 gap-inline">
            <Text className="text-[13px] font-semibold text-primary">
              {item.group}
              {item.isDemo ? " · exemplo" : ""}
            </Text>
            <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.name}</Text>
            <Text className="text-[15px] leading-5 text-foreground">{item.description}</Text>
            {item.lines.map((line) => (
              <Text key={line} className="text-[13px] text-muted-foreground">
                {line}
              </Text>
            ))}
            {item.whatsappUrl ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Chamar ${item.name} no WhatsApp`}
                onPress={() => {
                  if (item.whatsappUrl) void Linking.openURL(item.whatsappUrl);
                }}
                className="mt-inline min-h-[44px] flex-row items-center gap-stack self-start rounded-full bg-primary px-inset active:opacity-90"
              >
                <SymbolView {...symbolProps("message.fill")} size={16} tintColor={c.primaryForeground} />
                <Text className="text-[15px] font-semibold text-primary-foreground">WhatsApp</Text>
              </Pressable>
            ) : null}
          </View>
        </View>
      )}
    />
  );
}