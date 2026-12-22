import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { SymbolView } from "expo-symbols";
import { FlatList, Pressable, RefreshControl, View } from "react-native";

import { BrandMark } from "@/components/pv/BrandMark";
import { type Listing, ListingCard, ListingCardSkeleton } from "@/components/pv/ListingCard";
import { Notice } from "@/components/pv/Notice";
import { SectionHeader } from "@/components/pv/SectionHeader";
import { Text } from "@/components/ui/Text";
import { getCommunity, type GetCommunityOutput, listListings } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { opportunityKinds } from "@/lib/community";
import { categoryIcon, categoryShortName } from "@/lib/categories";
import { formatDeadline } from "@/lib/format";
import { useColumns } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { brand, depth, fonts, hairline, radius, space, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

interface HomeData {
  featured: Listing[];
  recent: Listing[];
  community: GetCommunityOutput;
}

export default function BairroScreen() {
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const insets = useTabInsets();
  const { bairro, bairroId, categories, metaState, reloadMeta } = useAppState();
  const { columns, width } = useColumns(150);

  const home = useLoad<HomeData>(
    async () => {
      const place = bairroId ? { neighborhoodId: bairroId } : {};
      const [featured, recent, community] = await Promise.all([
        listListings({ ...place, featured: true, limit: 10 }),
        listListings({ ...place, limit: 24 }),
        getCommunity(place),
      ]);
      return { featured: featured.listings, recent: recent.listings, community };
    },
    `home:${bairroId ?? "all"}`,
    metaState === "ready",
  );

  const failed = metaState === "error" || home.state === "error";
  const loading = !failed && home.data === null;
  const data = home.data;

  const header = (
    <View>
      <LinearGradient
        colors={brand.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{ paddingTop: insets.top + space.inset, paddingHorizontal: space.margin, paddingBottom: space.margin }}
      >
        <View className="flex-row items-center justify-between">
          <View className="flex-row items-center gap-stack">
            <BrandMark size={30} plain={brand.onBrand} />
            <Text style={{ fontFamily: fonts.display, fontSize: 20, color: brand.onBrand, letterSpacing: -0.4 }}>
              PassaVisão
            </Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Bairro: ${bairro?.name ?? "todos os bairros"}. Trocar`}
            onPress={() => router.push("/bairro")}
            className="min-h-[44px] flex-row items-center gap-inline rounded-full bg-white/20 px-inset active:bg-white/30"
          >
            <SymbolView {...symbolProps("mappin")} size={16} tintColor={brand.onBrand} />
            <Text style={{ color: brand.onBrand }} className="text-[15px] font-semibold">
              {bairro?.name ?? "Todos os bairros"}
            </Text>
            <SymbolView {...symbolProps("chevron.down")} size={14} tintColor={brand.onBrand} />
          </Pressable>
        </View>

        <Text
          accessibilityRole="header"
          style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 32, color: brand.onBrand, letterSpacing: -0.6 }}
          className="mt-margin"
        >
          Encontre, anuncie e fortaleça o comércio do seu bairro.
        </Text>
        <Text style={{ color: brand.onBrand }} className="mt-stack text-[15px] leading-5">
          Aqui, a oportunidade está mais perto do que você imagina!
        </Text>

        <Pressable
          accessibilityRole="search"
          accessibilityLabel="O que você procura no seu bairro?"
          onPress={() => router.navigate("/buscar")}
          className="mt-inset min-h-[52px] flex-row items-center gap-stack rounded-full bg-white px-inset active:opacity-90"
          style={depth("light")}
        >
          <SymbolView {...symbolProps("magnifyingglass")} size={20} tintColor="#685b70" />
          <Text style={{ color: "#685b70" }} className="flex-1 text-[17px]">
            O que você procura no seu bairro?
          </Text>
        </Pressable>
      </LinearGradient>

      <FlatList
        horizontal
        data={categories}
        keyExtractor={(item) => item.id}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item, paddingVertical: space.margin }}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={item.name}
            onPress={() => router.navigate({ pathname: "/buscar", params: { categoria: item.id } })}
            className="w-[72px] items-center gap-stack active:opacity-70"
          >
            <View className="h-[60px] w-[60px] items-center justify-center rounded-full bg-secondary">
              <SymbolView {...symbolProps(categoryIcon(item.slug))} size={26} tintColor={c.primary} />
            </View>
            <Text className="text-center text-[13px] leading-4 text-foreground" numberOfLines={2}>
              {categoryShortName(item.slug, item.name)}
            </Text>
          </Pressable>
        )}
      />

      {failed ? (
        <Notice
          title="Não deu para carregar o bairro"
          body="Confira sua internet e tente de novo."
          action={{
            label: "Tentar de novo",
            onPress: () => {
              if (metaState === "error") reloadMeta();
              home.reload();
            },
          }}
        />
      ) : null}

      {loading ? (
        <View className="flex-row gap-item px-margin pb-group">
          <ListingCardSkeleton width={220} />
          <ListingCardSkeleton width={220} />
        </View>
      ) : null}

      {data && data.featured.length > 0 ? (
        <View className="pb-group">
          <SectionHeader title="Ofertas perto de você" />
          <FlatList
            horizontal
            data={data.featured}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item }}
            renderItem={({ item }) => <ListingCard item={item} width={220} aspect={0.82} />}
          />
        </View>
      ) : null}

      {data && data.community.businesses.length > 0 ? (
        <View className="pb-group">
          <SectionHeader title="Comércio em destaque" action={{ label: "Ver todos", onPress: () => router.push("/comercios") }} />
          <FlatList
            horizontal
            data={data.community.businesses}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.item }}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${item.name}, ${item.segment}`}
                onPress={() => router.push("/comercios")}
                className="w-[164px] active:opacity-80"
              >
                <View
                  style={{ height: 108, borderRadius: radius.card, borderWidth: hairline, borderColor: c.border }}
                  className="items-center justify-center overflow-hidden bg-muted"
                >
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={200} />
                  ) : (
                    <SymbolView {...symbolProps("storefront")} size={28} tintColor={c.mutedForeground} />
                  )}
                </View>
                <Text className="pt-stack text-[15px] font-semibold text-foreground" numberOfLines={1}>
                  {item.name}
                </Text>
                <Text className="text-[13px] text-muted-foreground" numberOfLines={1}>
                  {item.isDemo ? `${item.segment} · exemplo` : item.segment}
                </Text>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      {data && data.community.services.length > 0 ? (
        <View className="pb-group">
          <SectionHeader
            title="Profissionais do bairro"
            action={{ label: "Ver todos", onPress: () => router.push("/profissionais") }}
          />
          <FlatList
            horizontal
            data={data.community.services}
            keyExtractor={(item) => item.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.inset }}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={item.profession}
                onPress={() => router.push("/profissionais")}
                className="w-[84px] items-center gap-stack active:opacity-80"
              >
                <View
                  style={{ borderWidth: hairline, borderColor: c.border }}
                  className="h-[76px] w-[76px] items-center justify-center overflow-hidden rounded-full bg-muted"
                >
                  {item.imageUrl ? (
                    <Image source={{ uri: item.imageUrl }} style={{ width: "100%", height: "100%" }} contentFit="cover" transition={200} />
                  ) : (
                    <SymbolView {...symbolProps("wrench")} size={26} tintColor={c.mutedForeground} />
                  )}
                </View>
                <Text className="text-center text-[13px] font-semibold leading-4 text-foreground" numberOfLines={2}>
                  {item.profession}
                </Text>
              </Pressable>
            )}
          />
        </View>
      ) : null}

      {data && data.community.opportunities.length > 0 ? (
        <View className="pb-group">
          <SectionHeader
            title="Oportunidades do bairro"
            action={{ label: "Ver todas", onPress: () => router.navigate("/comunidade") }}
          />
          <View className="px-margin">
            {data.community.opportunities.slice(0, 3).map((item, index) => (
              <Pressable
                key={item.id}
                accessibilityRole="button"
                onPress={() => router.navigate("/comunidade")}
                className="min-h-[64px] flex-row items-center gap-item active:opacity-70"
                style={index > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}
              >
                <View className="flex-1 py-item">
                  <Text className="text-[13px] font-semibold text-primary">
                    {opportunityKinds[item.kind] ?? "Oportunidade"}
                    {item.isDemo ? " · exemplo" : ""}
                  </Text>
                  <Text className="text-[17px] leading-[22px] text-foreground">{item.title}</Text>
                </View>
                {formatDeadline(item.deadline) ? (
                  <Text className="text-[13px] text-muted-foreground">até {formatDeadline(item.deadline)}</Text>
                ) : null}
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}

      {data ? <SectionHeader title="Recém-publicados" /> : null}
    </View>
  );

  return (
    <View className="flex-1 bg-background">
      <StatusBar style={scheme === "dark" ? "light" : "auto"} />
      <FlatList
        key={columns}
        data={data?.recent ?? []}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListEmptyComponent={
          data ? (
            <Notice
              title="Ainda não há anúncios aqui"
              body="Seja a primeira pessoa a anunciar neste bairro."
              action={{ label: "Anunciar grátis", onPress: () => router.push("/anunciar") }}
            />
          ) : undefined
        }
        columnWrapperStyle={columns > 1 ? { gap: space.item, paddingHorizontal: space.margin } : undefined}
        contentContainerStyle={{ paddingBottom: insets.bottom, gap: space.margin }}
        renderItem={({ item }) => <ListingCard item={item} width={width} />}
        refreshControl={<RefreshControl refreshing={home.refreshing} onRefresh={home.reload} tintColor={c.primary} />}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}