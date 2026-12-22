import { Image } from "expo-image";
import { SymbolView } from "expo-symbols";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";
import { ZoomLink } from "@/components/ui/ZoomLink";
import type { ListListingsOutput } from "@/lib/api.gen";
import { priceLabel, timeAgo } from "@/lib/format";
import { symbolProps } from "@/lib/symbols";
import { fonts, hairline, radius, useThemeColors } from "@/lib/theme";

export type Listing = ListListingsOutput["listings"][number];

const statusLabels: Record<string, string> = { sold: "Vendido", paused: "Pausado" };

/** One listing as a photo with its price tag: the same construction in every grid and shelf. */
export function ListingCard({ item, width, aspect = 1 }: { item: Listing; width: number; aspect?: number }) {
  const c = useThemeColors();
  const price = priceLabel(item.kind, item.priceCents);
  const status = statusLabels[item.status];
  return (
    <ZoomLink
      href={{ pathname: "/anuncio/[id]", params: { id: item.id } }}
      accessibilityLabel={`${item.title}, ${price}, ${item.neighborhoodName}`}
      style={{ width }}
    >
      <View
        style={{
          width,
          height: width * aspect,
          borderRadius: radius.card,
          overflow: "hidden",
          backgroundColor: c.muted,
          borderWidth: hairline,
          borderColor: c.border,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {item.imageUrl ? (
          <Image
            source={{ uri: item.imageUrl }}
            style={{ width: "100%", height: "100%" }}
            contentFit="cover"
            transition={200}
            accessibilityIgnoresInvertColors
          />
        ) : (
          <SymbolView {...symbolProps("photo")} size={32} tintColor={c.mutedForeground} />
        )}
        {status || item.isDemo ? (
          <View className="absolute left-stack top-stack rounded-full bg-background/90 px-stack py-inline">
            <Text className="text-[12px] font-semibold text-foreground">{status ?? "Exemplo"}</Text>
          </View>
        ) : null}
      </View>
      <View className="gap-inline pt-stack">
        <Text style={{ fontFamily: fonts.display, fontSize: 20, lineHeight: 24, color: c.primary }}>{price}</Text>
        <Text className="text-[15px] leading-5 text-foreground" numberOfLines={2}>
          {item.title}
        </Text>
        <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
          {item.neighborhoodName} · {timeAgo(item.createdAt)}
        </Text>
      </View>
    </ZoomLink>
  );
}

export function ListingCardSkeleton({ width }: { width: number }) {
  return (
    <View style={{ width }} className="gap-stack">
      <View style={{ width, height: width, borderRadius: radius.card }} className="bg-muted" />
      <View className="h-[18px] w-1/2 rounded-full bg-muted" />
      <View className="h-[14px] w-4/5 rounded-full bg-muted" />
    </View>
  );
}