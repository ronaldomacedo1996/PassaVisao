import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, RefreshControl, ScrollView, View } from "react-native";

import { Chip } from "@/components/pv/Chip";
import { ListingCard, ListingCardSkeleton } from "@/components/pv/ListingCard";
import { Notice } from "@/components/pv/Notice";
import { ScreenTitle } from "@/components/pv/ScreenTitle";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { listListings, type ListListingsInput } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { categoryShortName } from "@/lib/categories";
import { useColumns } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

type Sort = NonNullable<ListListingsInput["sort"]>;
type Kind = NonNullable<ListListingsInput["kind"]>;
type Condition = NonNullable<ListListingsInput["condition"]>;

const sorts: { value: Sort; label: string }[] = [
  { value: "recent", label: "Mais recentes" },
  { value: "popular", label: "Mais populares" },
  { value: "price", label: "Menor preço" },
];
const kinds: { value: Kind; label: string }[] = [
  { value: "venda", label: "À venda" },
  { value: "servico", label: "Serviços" },
  { value: "troca", label: "Troca" },
  { value: "gratis", label: "Grátis" },
  { value: "divulgacao", label: "Divulgação" },
];
const conditions: { value: Condition; label: string }[] = [
  { value: "novo", label: "Novo" },
  { value: "seminovo", label: "Seminovo" },
  { value: "usado", label: "Usado" },
];
const prices = [
  { value: 5000, label: "Até R$ 50" },
  { value: 20000, label: "Até R$ 200" },
  { value: 50000, label: "Até R$ 500" },
  { value: 100000, label: "Até R$ 1.000" },
];

function Row({ children }: { children: React.ReactNode }) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ paddingHorizontal: space.margin, gap: space.stack }}
    >
      {children}
    </ScrollView>
  );
}

export default function BuscarScreen() {
  const c = useThemeColors();
  const insets = useTabInsets();
  const params = useLocalSearchParams<{ categoria?: string }>();
  const { bairro, bairroId, categories } = useAppState();
  const { columns, width } = useColumns(150);

  const [text, setText] = useState("");
  const [q, setQ] = useState("");
  const [categoryId, setCategoryId] = useState<string | null>(null);
  const [onlyBairro, setOnlyBairro] = useState(true);
  const [sort, setSort] = useState<Sort>("recent");
  const [kind, setKind] = useState<Kind | null>(null);
  const [condition, setCondition] = useState<Condition | null>(null);
  const [maxPrice, setMaxPrice] = useState<number | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    if (params.categoria) setCategoryId(params.categoria);
  }, [params.categoria]);

  // Search as the person types, a beat after the last key.
  useEffect(() => {
    const timer = setTimeout(() => setQ(text.trim()), 350);
    return () => clearTimeout(timer);
  }, [text]);

  const place = onlyBairro && bairroId ? bairroId : null;
  const input: ListListingsInput = {
    sort,
    limit: 40,
    ...(q ? { q } : {}),
    ...(categoryId ? { categoryId } : {}),
    ...(place ? { neighborhoodId: place } : {}),
    ...(kind ? { kind } : {}),
    ...(condition ? { condition } : {}),
    ...(maxPrice !== null ? { maxPriceCents: maxPrice } : {}),
  };
  const results = useLoad(() => listListings(input), JSON.stringify(input));
  const extraFilters = (kind ? 1 : 0) + (condition ? 1 : 0) + (maxPrice !== null ? 1 : 0) + (sort !== "recent" ? 1 : 0);

  const header = (
    <View className="gap-item pb-stack">
      <View className="gap-item px-margin" style={{ paddingTop: insets.top + space.inset }}>
        <ScreenTitle>Buscar</ScreenTitle>
        <View className="flex-row items-center gap-stack">
          <View className="flex-1 justify-center">
            <Input
              value={text}
              onChangeText={setText}
              placeholder="O que você procura no seu bairro?"
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Buscar anúncios"
              className="min-h-[52px] rounded-full pl-[44px] text-[17px]"
            />
            <View pointerEvents="none" className="absolute left-inset">
              <SymbolView {...symbolProps("magnifyingglass")} size={20} tintColor={c.mutedForeground} />
            </View>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={showFilters ? "Esconder filtros" : "Mostrar filtros"}
            accessibilityState={{ expanded: showFilters }}
            onPress={() => setShowFilters((value) => !value)}
            className={`h-[52px] w-[52px] items-center justify-center rounded-full active:opacity-80 ${extraFilters > 0 ? "bg-primary" : "bg-secondary"}`}
          >
            <SymbolView
              {...symbolProps("slider.horizontal.3")}
              size={22}
              tintColor={extraFilters > 0 ? c.primaryForeground : c.foreground}
            />
          </Pressable>
        </View>
      </View>

      <Row>
        <Chip label="Tudo" selected={categoryId === null} onPress={() => setCategoryId(null)} />
        {categories.map((category) => (
          <Chip
            key={category.id}
            label={categoryShortName(category.slug, category.name)}
            selected={categoryId === category.id}
            onPress={() => setCategoryId(categoryId === category.id ? null : category.id)}
          />
        ))}
      </Row>

      {showFilters ? (
        <View className="gap-item">
          <Row>
            {bairro ? (
              <Chip label={`Só em ${bairro.name}`} selected={onlyBairro} onPress={() => setOnlyBairro(true)} />
            ) : null}
            <Chip label="Todos os bairros" selected={!onlyBairro || !bairro} onPress={() => setOnlyBairro(false)} />
          </Row>
          <Row>
            {sorts.map((item) => (
              <Chip key={item.value} label={item.label} selected={sort === item.value} onPress={() => setSort(item.value)} />
            ))}
          </Row>
          <Row>
            {kinds.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                selected={kind === item.value}
                onPress={() => setKind(kind === item.value ? null : item.value)}
              />
            ))}
          </Row>
          <Row>
            {conditions.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                selected={condition === item.value}
                onPress={() => setCondition(condition === item.value ? null : item.value)}
              />
            ))}
          </Row>
          <Row>
            {prices.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                selected={maxPrice === item.value}
                onPress={() => setMaxPrice(maxPrice === item.value ? null : item.value)}
              />
            ))}
          </Row>
        </View>
      ) : null}

      {results.data ? (
        <Text className="px-margin pt-stack text-[13px] text-muted-foreground">
          {results.data.listings.length === 0
            ? "Nenhum anúncio"
            : results.data.listings.length === 1
              ? "1 anúncio"
              : `${results.data.listings.length}${results.data.hasMore ? "+" : ""} anúncios`}
          {place && bairro ? ` em ${bairro.name}` : " em todos os bairros"}
        </Text>
      ) : null}

      {results.state === "loading" ? (
        <View className="flex-row gap-item px-margin pt-stack">
          <ListingCardSkeleton width={width} />
          <ListingCardSkeleton width={width} />
        </View>
      ) : null}
      {results.state === "error" ? (
        <Notice
          title="A busca não respondeu"
          body="Confira sua internet e tente de novo."
          action={{ label: "Tentar de novo", onPress: results.reload }}
        />
      ) : null}
    </View>
  );

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <FlatList
        key={columns}
        data={results.data?.listings ?? []}
        numColumns={columns}
        keyExtractor={(item) => item.id}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentInsetAdjustmentBehavior="automatic"
        ListHeaderComponent={header}
        ListEmptyComponent={
          results.state === "ready" ? (
            <Notice
              title="Nada por aqui ainda"
              body={
                place
                  ? "Tente outra palavra, ou procure em todos os bairros."
                  : "Tente outra palavra ou tire algum filtro."
              }
              action={
                place
                  ? { label: "Buscar em todos os bairros", onPress: () => setOnlyBairro(false) }
                  : { label: "Anunciar grátis", onPress: () => router.push("/anunciar") }
              }
            />
          ) : undefined
        }
        columnWrapperStyle={columns > 1 ? { gap: space.item, paddingHorizontal: space.margin } : undefined}
        contentContainerStyle={{ paddingBottom: insets.bottom, gap: space.margin }}
        renderItem={({ item }) => <ListingCard item={item} width={width} />}
        refreshControl={<RefreshControl refreshing={results.refreshing} onRefresh={results.reload} tintColor={c.primary} />}
      />
    </KeyboardAvoidingView>
  );
}