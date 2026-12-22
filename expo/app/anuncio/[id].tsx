import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { FlatList, Linking, Pressable, ScrollView, Share, useWindowDimensions, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Notice } from "@/components/pv/Notice";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { ZoomTarget } from "@/components/ui/ZoomLink";
import { addFavorite, ApiError, deleteListing, getListing, removeFavorite, updateListing } from "@/lib/api.gen";
import { conditionLabels, kindLabels, priceLabel, timeAgo } from "@/lib/format";
import { success, tick } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { depth, fonts, hairline, space, useAppColorScheme, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View className="min-h-[44px] flex-row items-center justify-between gap-item py-stack">
      <Text className="text-[15px] text-muted-foreground">{label}</Text>
      <Text className="flex-1 text-right text-[15px] font-semibold text-foreground">{value}</Text>
    </View>
  );
}

export default function AnuncioScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const c = useThemeColors();
  const scheme = useAppColorScheme();
  const insets = useSafeAreaInsets();
  const { width: windowWidth } = useWindowDimensions();
  const width = Math.min(windowWidth, 640);
  const { session } = useSession();
  const toast = useToast();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);
  const [missing, setMissing] = useState(false);

  const listing = useLoad(
    () =>
      getListing({ id }).catch((error: unknown) => {
        if (error instanceof ApiError && error.status === 404) setMissing(true);
        throw error;
      }),
    `listing:${id}:${session?.user.id ?? "guest"}`,
  );
  const item = listing.data;

  if (!item) {
    return (
      <View className="flex-1 bg-background">
        <ZoomTarget style={{ width: "100%", height: width, backgroundColor: c.muted }} />
        {listing.state === "error" ? (
          missing ? (
            <Notice title="Este anúncio saiu do ar" action={{ label: "Voltar", onPress: () => router.back() }} />
          ) : (
            <Notice
              title="Não deu para abrir o anúncio"
              body="Confira sua internet e tente de novo."
              action={{ label: "Tentar de novo", onPress: listing.reload }}
            />
          )
        ) : (
          <View className="gap-item p-margin">
            <View className="h-[28px] w-1/3 rounded-full bg-muted" />
            <View className="h-[20px] w-4/5 rounded-full bg-muted" />
            <View className="h-[16px] w-full rounded-full bg-muted" />
          </View>
        )}
      </View>
    );
  }

  const price = priceLabel(item.kind, item.priceCents);

  async function toggleFavorite() {
    if (!item) return;
    if (!session) {
      router.push("/entrar");
      return;
    }
    const next = !item.isFavorite;
    tick();
    listing.setData({ ...item, isFavorite: next });
    try {
      await (next ? addFavorite({ listingId: item.id }) : removeFavorite({ listingId: item.id }));
    } catch {
      listing.setData({ ...item, isFavorite: !next });
      toast.show({ message: "Não deu para salvar o favorito" });
    }
  }

  async function share() {
    if (!item) return;
    try {
      await Share.share({ message: `${item.title} — ${price}, em ${item.neighborhoodName}. Veja no aplicativo PassaVisão.` });
    } catch {
      toast.show({ message: "Não deu para compartilhar neste aparelho" });
    }
  }

  async function setStatus(status: "active" | "paused" | "sold") {
    if (!item) return;
    const previous = item.status;
    listing.setData({ ...item, status });
    try {
      await updateListing({ id: item.id, status });
      success();
      toast.show({
        message: status === "sold" ? "Marcado como vendido" : status === "paused" ? "Anúncio pausado" : "Anúncio no ar",
        action: { label: "Desfazer", onPress: () => void setStatus(previous === "removed" ? "active" : previous === "__unknown__" ? "active" : previous) },
      });
    } catch {
      listing.setData({ ...item, status: previous });
      toast.show({ message: "Não deu para atualizar o anúncio" });
    }
  }

  async function remove() {
    if (!item) return;
    setBusy(true);
    try {
      await deleteListing({ id: item.id });
      toast.show({ message: "Anúncio excluído" });
      router.back();
    } catch {
      setBusy(false);
      toast.show({ message: "Não deu para excluir o anúncio" });
    }
  }

  const contactHeight = 52 + space.item * 2 + insets.bottom;

  return (
    <View className="flex-1 bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingBottom: (item.isOwner ? space.group : contactHeight) + space.group }}
      >
        <ZoomTarget style={{ width: "100%", height: width, backgroundColor: c.muted, alignItems: "center" }}>
          {item.imageUrls.length > 0 ? (
            <FlatList
              horizontal
              pagingEnabled
              data={item.imageUrls}
              keyExtractor={(url) => url}
              showsHorizontalScrollIndicator={false}
              style={{ width }}
              renderItem={({ item: url, index }) => (
                <Image
                  source={{ uri: url }}
                  style={{ width, height: width }}
                  contentFit="cover"
                  transition={200}
                  accessibilityLabel={`Foto ${index + 1} de ${item.imageUrls.length}: ${item.title}`}
                />
              )}
            />
          ) : (
            <View className="flex-1 items-center justify-center">
              <SymbolView {...symbolProps("photo")} size={48} tintColor={c.mutedForeground} />
            </View>
          )}
        </ZoomTarget>

        <View style={readable} className="gap-item px-margin pt-margin">
          {item.isDemo ? (
            <Text className="text-[13px] font-semibold text-muted-foreground">Anúncio de demonstração</Text>
          ) : null}
          {item.status !== "active" ? (
            <View className="self-start rounded-full bg-secondary px-item py-inline">
              <Text className="text-[13px] font-semibold text-foreground">
                {item.status === "sold" ? "Vendido" : item.status === "paused" ? "Pausado" : "Fora do ar"}
              </Text>
            </View>
          ) : null}
          <Text style={{ fontFamily: fonts.display, fontSize: 40, lineHeight: 46, letterSpacing: -1, color: c.primary }}>
            {price}
          </Text>
          <Text accessibilityRole="header" className="text-[22px] font-bold leading-7 text-foreground">
            {item.title}
          </Text>

          <View className="flex-row gap-stack pt-stack">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={item.isFavorite ? "Tirar dos favoritos" : "Guardar nos favoritos"}
              onPress={toggleFavorite}
              className="min-h-[44px] flex-1 flex-row items-center justify-center gap-stack rounded-control bg-secondary active:opacity-80"
            >
              <SymbolView
                {...symbolProps(item.isFavorite ? "heart.fill" : "heart")}
                size={20}
                tintColor={item.isFavorite ? c.primary : c.foreground}
              />
              <Text className="text-[15px] font-semibold text-foreground">{item.isFavorite ? "Favoritado" : "Favoritar"}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={share}
              className="min-h-[44px] flex-1 flex-row items-center justify-center gap-stack rounded-control bg-secondary active:opacity-80"
            >
              <SymbolView {...symbolProps("square.and.arrow.up")} size={20} tintColor={c.foreground} />
              <Text className="text-[15px] font-semibold text-foreground">Compartilhar</Text>
            </Pressable>
          </View>

          {item.description ? <Text className="pt-item text-[17px] leading-[24px] text-foreground">{item.description}</Text> : null}

          <View className="mt-item" style={{ borderTopWidth: hairline, borderTopColor: c.border }}>
            <Fact label="Tipo" value={kindLabels[item.kind] ?? "Outro"} />
            {item.condition ? <Fact label="Estado" value={conditionLabels[item.condition] ?? "—"} /> : null}
            <Fact label="Categoria" value={item.categoryName} />
            <Fact label="Bairro" value={item.neighborhoodName} />
            <Fact label="Anunciante" value={item.advertiserName} />
            <Fact label="Publicado" value={timeAgo(item.createdAt)} />
            <Fact label="Visualizações" value={String(item.viewsCount)} />
          </View>

          {item.isOwner ? (
            <View className="gap-stack pt-group">
              <Text className="text-[13px] font-semibold text-muted-foreground">Seu anúncio</Text>
              {item.status === "active" ? (
                <Button onPress={() => void setStatus("sold")}>Marcar como vendido</Button>
              ) : (
                <Button onPress={() => void setStatus("active")}>Colocar no ar de novo</Button>
              )}
              {item.status === "active" ? (
                <Button variant="tinted" onPress={() => void setStatus("paused")}>
                  Pausar anúncio
                </Button>
              ) : null}
              <Button variant="tinted" onPress={() => router.push({ pathname: "/anunciar", params: { id: item.id } })}>
                Editar anúncio
              </Button>
              {confirmDelete ? (
                <View className="flex-row gap-stack pt-item">
                  <Button variant="ghost" className="flex-1" onPress={() => setConfirmDelete(false)}>
                    Cancelar
                  </Button>
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={remove}
                    className="min-h-[44px] flex-1 items-center justify-center rounded-control bg-destructive active:opacity-80"
                  >
                    <Text className="font-semibold text-destructive-foreground">{busy ? "Excluindo…" : "Excluir de vez"}</Text>
                  </Pressable>
                </View>
              ) : (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => setConfirmDelete(true)}
                  className="mt-item min-h-[44px] items-center justify-center active:opacity-60"
                >
                  <Text className="font-semibold text-destructive">Excluir anúncio</Text>
                </Pressable>
              )}
            </View>
          ) : (
            <Pressable
              accessibilityRole="button"
              onPress={() =>
                session ? router.push({ pathname: "/denunciar", params: { id: item.id } }) : router.push("/entrar")
              }
              className="mt-group min-h-[44px] flex-row items-center justify-center gap-stack active:opacity-60"
            >
              <SymbolView {...symbolProps("flag")} size={16} tintColor={c.mutedForeground} />
              <Text className="text-[15px] text-muted-foreground">Denunciar anúncio suspeito</Text>
            </Pressable>
          )}
        </View>
      </ScrollView>

      {item.isOwner ? null : (
        <View
          className="absolute bottom-0 left-0 right-0 bg-background px-margin"
          style={[{ paddingTop: space.item, paddingBottom: insets.bottom + space.item }, depth(scheme)]}
        >
          {item.whatsappUrl && item.status === "active" ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => {
                if (item.whatsappUrl) void Linking.openURL(item.whatsappUrl);
              }}
              className="min-h-[52px] flex-row items-center justify-center gap-stack rounded-full bg-primary active:opacity-90"
            >
              <SymbolView {...symbolProps("message.fill")} size={20} tintColor={c.primaryForeground} />
              <Text className="text-[17px] font-bold text-primary-foreground">Chamar no WhatsApp</Text>
            </Pressable>
          ) : (
            <View className="min-h-[52px] items-center justify-center rounded-full bg-secondary px-inset">
              <Text className="text-center text-[15px] text-muted-foreground">
                {item.status !== "active"
                  ? "Este anúncio não está mais disponível"
                  : item.isDemo
                    ? "Anúncio de exemplo, sem contato"
                    : "O anunciante não informou WhatsApp"}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
}