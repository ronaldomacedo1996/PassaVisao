import { router } from "expo-router";
import { FlatList, RefreshControl, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { type Listing, ListingCard, ListingCardSkeleton } from "@/components/pv/ListingCard";
import { Notice } from "@/components/pv/Notice";
import { SignInPrompt } from "@/components/pv/SignInPrompt";
import { useColumns } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

interface Props {
  name: string;
  load: () => Promise<{ listings: Listing[] }>;
  empty: { title: string; body: string; action: { label: string; href: "/anunciar" | "/buscar" } };
  signIn: { title: string; body: string };
}

/** A signed-in person's own grid of listings: their ads, or the ones they saved. */
export function ListingGridScreen({ name, load, empty, signIn }: Props) {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { session, loading } = useSession();
  const { columns, width } = useColumns(150);
  const userId = session?.user.id;
  const list = useLoad(load, `${name}:${userId ?? "guest"}`, Boolean(userId));

  if (!loading && !session) {
    return (
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
        <SignInPrompt {...signIn} />
      </ScrollView>
    );
  }

  return (
    <FlatList
      key={columns}
      className="bg-background"
      data={list.data?.listings ?? []}
      numColumns={columns}
      keyExtractor={(item) => item.id}
      contentInsetAdjustmentBehavior="automatic"
      columnWrapperStyle={columns > 1 ? { gap: space.item } : undefined}
      contentContainerStyle={{ padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.margin }}
      renderItem={({ item }) => <ListingCard item={item} width={width} />}
      refreshControl={<RefreshControl refreshing={list.refreshing} onRefresh={list.reload} tintColor={c.primary} />}
      ListEmptyComponent={
        list.state === "error" ? (
          <Notice title="Não deu para carregar" body="Confira sua internet e tente de novo." action={{ label: "Tentar de novo", onPress: list.reload }} />
        ) : list.state === "ready" ? (
          <Notice
            title={empty.title}
            body={empty.body}
            action={{ label: empty.action.label, onPress: () => router.navigate(empty.action.href) }}
          />
        ) : (
          <View className="flex-row gap-item">
            <ListingCardSkeleton width={width} />
            <ListingCardSkeleton width={width} />
          </View>
        )
      }
    />
  );
}