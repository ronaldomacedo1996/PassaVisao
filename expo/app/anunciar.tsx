import AsyncStorage from "@react-native-async-storage/async-storage";
import { Image } from "expo-image";
import { router, useLocalSearchParams } from "expo-router";
import { SymbolView } from "expo-symbols";
import { useEffect, useRef, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/pv/Chip";
import { Field } from "@/components/pv/Field";
import { SignInPrompt } from "@/components/pv/SignInPrompt";
import { Toggle } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { addListingPhoto, ApiError, createListing, type CreateListingInput, getListing, getMyProfile, updateListing } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { parsePrice } from "@/lib/format";
import { success } from "@/lib/haptics";
import { readable } from "@/lib/layout";
import { type PickedPhoto, photosAvailable, pickPhoto } from "@/lib/photos";
import { useSession } from "@/lib/supabase-auth";
import { symbolProps } from "@/lib/symbols";
import { brand, fonts, hairline, radius, space, useThemeColors } from "@/lib/theme";

type Kind = CreateListingInput["kind"];
type Condition = NonNullable<CreateListingInput["condition"]>;

const kinds: { value: Kind; label: string }[] = [
  { value: "venda", label: "Vender" },
  { value: "troca", label: "Trocar" },
  { value: "servico", label: "Oferecer serviço" },
  { value: "gratis", label: "Doar" },
  { value: "divulgacao", label: "Divulgar negócio" },
];
const conditions: { value: Condition; label: string }[] = [
  { value: "novo", label: "Novo" },
  { value: "seminovo", label: "Seminovo" },
  { value: "usado", label: "Usado" },
];
const MAX_PHOTOS = 4;
const DRAFT_KEY = "passavisao.rascunho";

interface Draft {
  kind: Kind;
  title: string;
  description: string;
  price: string;
  categoryId: string | null;
  condition: Condition;
  showWhatsapp: boolean;
  whatsapp: string;
}

const emptyDraft: Draft = {
  kind: "venda",
  title: "",
  description: "",
  price: "",
  categoryId: null,
  condition: "usado",
  showWhatsapp: true,
  whatsapp: "",
};

export default function AnunciarScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { id: editId } = useLocalSearchParams<{ id?: string }>();
  const { session, loading: sessionLoading } = useSession();
  const { categories, neighborhoods, bairroId } = useAppState();

  const [draft, setDraft] = useState<Draft>(emptyDraft);
  const [neighborhoodId, setNeighborhoodId] = useState<string | null>(null);
  const [photos, setPhotos] = useState<PickedPhoto[]>([]);
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<"idle" | "saving" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const [published, setPublished] = useState<{ id: string; photosFailed: number } | null>(null);
  const userId = session?.user.id;
  const loadedFor = useRef<string | null>(null);

  // Start from the listing being edited, or from the draft left behind last time.
  useEffect(() => {
    if (!userId || loadedFor.current === `${userId}:${editId ?? ""}`) return;
    loadedFor.current = `${userId}:${editId ?? ""}`;
    let cancelled = false;
    (async () => {
      if (editId) {
        const item = await getListing({ id: editId });
        if (cancelled) return;
        setDraft({
          kind: item.kind === "__unknown__" ? "venda" : item.kind,
          title: item.title,
          description: item.description,
          price: item.priceCents ? String(item.priceCents / 100).replace(".", ",") : "",
          categoryId: item.categoryId,
          condition: item.condition && item.condition !== "__unknown__" ? item.condition : "usado",
          showWhatsapp: item.hasWhatsapp,
          whatsapp: "",
        });
        setNeighborhoodId(item.neighborhoodId);
      } else {
        const [saved, profile] = await Promise.all([
          AsyncStorage.getItem(DRAFT_KEY).catch(() => null),
          getMyProfile().catch(() => null),
        ]);
        if (cancelled) return;
        let next = emptyDraft;
        if (saved) {
          try {
            next = { ...emptyDraft, ...(JSON.parse(saved) as Partial<Draft>) };
          } catch {
            next = emptyDraft;
          }
        }
        if (!next.whatsapp && profile?.phone) next = { ...next, whatsapp: profile.phone };
        setDraft(next);
        setNeighborhoodId(profile?.neighborhoodId ?? bairroId);
      }
      setReady(true);
    })().catch(() => {
      if (!cancelled) setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [userId, editId, bairroId]);

  function change(patch: Partial<Draft>) {
    setDraft((current) => {
      const next = { ...current, ...patch };
      if (!editId) void AsyncStorage.setItem(DRAFT_KEY, JSON.stringify(next));
      return next;
    });
  }

  if (!sessionLoading && !session) {
    return (
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
        <SignInPrompt
          title="Anuncie grátis no seu bairro"
          body="Entre na sua conta para publicar. Leva menos de um minuto."
        />
      </ScrollView>
    );
  }

  if (published) {
    return (
      <View className="flex-1 items-center justify-center gap-item bg-background px-margin">
        <View className="h-[88px] w-[88px] items-center justify-center rounded-full" style={{ backgroundColor: brand.magenta }}>
          <SymbolView {...symbolProps("checkmark")} size={44} tintColor={brand.onBrand} />
        </View>
        <Text
          accessibilityRole="header"
          className="pt-item text-center"
          style={{ fontFamily: fonts.display, fontSize: 34, lineHeight: 40, letterSpacing: -0.8, color: c.foreground }}
        >
          Seu anúncio está no ar!
        </Text>
        <Text className="text-center text-[17px] text-muted-foreground">
          {published.photosFailed > 0
            ? "O anúncio foi publicado, mas uma ou mais fotos não subiram. Você pode tentar de novo depois."
            : "Agora é só esperar o contato dos vizinhos."}
        </Text>
        <Button
          className="mt-margin self-stretch"
          onPress={() => router.replace({ pathname: "/anuncio/[id]", params: { id: published.id } })}
        >
          Ver meu anúncio
        </Button>
        <Button variant="ghost" className="self-stretch" onPress={() => router.back()}>
          Voltar ao bairro
        </Button>
      </View>
    );
  }

  const hasPrice = draft.kind === "venda" || draft.kind === "servico" || draft.kind === "divulgacao";
  const hasCondition = draft.kind === "venda" || draft.kind === "troca" || draft.kind === "gratis";
  const priceCents = draft.price.trim() ? parsePrice(draft.price) : null;
  const errors = {
    title: draft.title.trim().length < 3 ? "Escreva um título com pelo menos 3 letras." : null,
    price:
      hasPrice && draft.price.trim() && priceCents === null
        ? "Digite só o valor, como 250 ou 49,90."
        : draft.kind === "venda" && !draft.price.trim()
          ? "Informe o preço."
          : null,
    category: draft.categoryId ? null : "Escolha uma categoria.",
    neighborhood: neighborhoodId ? null : "Escolha o bairro.",
    whatsapp:
      draft.showWhatsapp && (editId ? draft.whatsapp.trim().length > 0 : true) && draft.whatsapp.replace(/\D/g, "").length < 10
        ? "Digite o WhatsApp com DDD."
        : null,
  };
  const invalid = Object.values(errors).some(Boolean);

  async function submit() {
    setTried(true);
    setError(null);
    if (invalid || !draft.categoryId || !neighborhoodId) return;
    setState("saving");
    try {
      const common = {
        kind: draft.kind,
        title: draft.title.trim(),
        description: draft.description.trim(),
        priceCents: hasPrice ? priceCents : null,
        categoryId: draft.categoryId,
        neighborhoodId,
        condition: hasCondition ? draft.condition : null,
      };
      if (editId) {
        const keepNumber = draft.showWhatsapp && !draft.whatsapp.trim();
        await updateListing({
          id: editId,
          ...common,
          ...(keepNumber ? {} : { showWhatsapp: draft.showWhatsapp, whatsapp: draft.whatsapp }),
        });
        success();
        router.back();
        return;
      }
      const created = await createListing({ ...common, showWhatsapp: draft.showWhatsapp, whatsapp: draft.whatsapp });
      let photosFailed = 0;
      for (const photo of photos) {
        try {
          await addListingPhoto({ id: created.id, base64: photo.base64, contentType: photo.contentType });
        } catch {
          photosFailed += 1;
        }
      }
      await AsyncStorage.removeItem(DRAFT_KEY).catch(() => undefined);
      success();
      setPublished({ id: created.id, photosFailed });
    } catch (cause) {
      setState("idle");
      if (cause instanceof ApiError && cause.status === 429) setError("Você atingiu o limite de 10 anúncios por dia. Tente amanhã.");
      else if (cause instanceof ApiError && cause.status === 400) setError("Confira o WhatsApp e os campos e tente de novo.");
      else setError("Não deu para publicar agora. Confira sua internet e tente de novo.");
    }
  }

  async function addPhoto() {
    const photo = await pickPhoto().catch(() => null);
    if (photo) setPhotos((current) => [...current, photo].slice(0, MAX_PHOTOS));
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { padding: space.margin, paddingBottom: insets.bottom + space.pause, gap: space.margin, opacity: ready ? 1 : 0.5 },
        ]}
      >
        <Field label="O que você quer fazer?">
          <View className="flex-row flex-wrap gap-stack">
            {kinds.map((item) => (
              <Chip key={item.value} label={item.label} selected={draft.kind === item.value} onPress={() => change({ kind: item.value })} />
            ))}
          </View>
        </Field>

        {editId ? null : (
          <Field label={`Fotos (até ${MAX_PHOTOS})`}>
            <View className="flex-row flex-wrap gap-stack">
              {photos.map((photo, index) => (
                <Pressable
                  key={photo.uri}
                  accessibilityRole="button"
                  accessibilityLabel={`Remover foto ${index + 1}`}
                  onPress={() => setPhotos((current) => current.filter((_, i) => i !== index))}
                  style={{ width: 76, height: 76, borderRadius: radius.control, overflow: "hidden", borderWidth: hairline, borderColor: c.border }}
                >
                  <Image source={{ uri: photo.uri }} style={{ width: "100%", height: "100%" }} contentFit="cover" />
                  <View className="absolute right-inline top-inline h-[24px] w-[24px] items-center justify-center rounded-full bg-background/90">
                    <SymbolView {...symbolProps("xmark")} size={12} tintColor={c.foreground} />
                  </View>
                </Pressable>
              ))}
              {photos.length < MAX_PHOTOS ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel="Adicionar foto"
                  disabled={!photosAvailable}
                  onPress={addPhoto}
                  className="h-[76px] w-[76px] items-center justify-center rounded-control bg-secondary active:opacity-80"
                >
                  <SymbolView {...symbolProps("camera")} size={26} tintColor={photosAvailable ? c.primary : c.mutedForeground} />
                </Pressable>
              ) : null}
            </View>
            {photosAvailable ? null : (
              <Text className="text-[13px] text-muted-foreground">
                As fotos ficam disponíveis depois que o aplicativo terminar de se atualizar. Feche e abra de novo em alguns minutos.
              </Text>
            )}
          </Field>
        )}

        <Field label="Título" error={tried ? errors.title : null}>
          <Input
            value={draft.title}
            onChangeText={(title) => change({ title })}
            placeholder="Ex.: Bicicleta aro 26"
            maxLength={100}
            accessibilityLabel="Título do anúncio"
          />
        </Field>

        {hasPrice ? (
          <Field label={draft.kind === "venda" ? "Preço (R$)" : "Preço (R$), se quiser informar"} error={tried ? errors.price : null}>
            <Input
              value={draft.price}
              onChangeText={(price) => change({ price })}
              placeholder="0,00"
              keyboardType="decimal-pad"
              accessibilityLabel="Preço em reais"
            />
          </Field>
        ) : null}

        <Field label="Descrição">
          <Input
            value={draft.description}
            onChangeText={(description) => change({ description })}
            placeholder="Conte os detalhes: estado, medidas, como combinar a entrega…"
            multiline
            maxLength={2000}
            accessibilityLabel="Descrição do anúncio"
            className="min-h-[112px]"
            style={{ textAlignVertical: "top" }}
          />
        </Field>

        <Field label="Categoria" error={tried ? errors.category : null}>
          <View className="flex-row flex-wrap gap-stack">
            {categories.map((category) => (
              <Chip
                key={category.id}
                label={category.name}
                selected={draft.categoryId === category.id}
                onPress={() => change({ categoryId: category.id })}
              />
            ))}
          </View>
        </Field>

        {hasCondition ? (
          <Field label="Estado do produto">
            <View className="flex-row flex-wrap gap-stack">
              {conditions.map((item) => (
                <Chip key={item.value} label={item.label} selected={draft.condition === item.value} onPress={() => change({ condition: item.value })} />
              ))}
            </View>
          </Field>
        ) : null}

        <Field label="Bairro" error={tried ? errors.neighborhood : null}>
          <View className="flex-row flex-wrap gap-stack">
            {neighborhoods.map((n) => (
              <Chip key={n.id} label={n.name} selected={neighborhoodId === n.id} onPress={() => setNeighborhoodId(n.id)} />
            ))}
          </View>
        </Field>

        <View className="gap-stack">
          <Toggle
            label="Mostrar meu WhatsApp no anúncio"
            detail="Quem se interessar fala direto com você."
            value={draft.showWhatsapp}
            onChange={(showWhatsapp) => change({ showWhatsapp })}
          />
          {draft.showWhatsapp ? (
            <Field label="WhatsApp com DDD" error={tried ? errors.whatsapp : null}>
              <Input
                value={draft.whatsapp}
                onChangeText={(whatsapp) => change({ whatsapp })}
                placeholder={editId ? "Deixe em branco para manter o número atual" : "(84) 90000-0000"}
                keyboardType="phone-pad"
                textContentType="telephoneNumber"
                autoComplete="tel"
                accessibilityLabel="WhatsApp com DDD"
              />
            </Field>
          ) : null}
        </View>

        {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
        {tried && invalid ? <Text className="text-[15px] text-destructive">Falta preencher os campos marcados acima.</Text> : null}

        <Button disabled={state === "saving" || !ready} onPress={submit} className="min-h-[52px] rounded-full">
          {state === "saving" ? "Publicando…" : editId ? "Salvar alterações" : "Publicar anúncio grátis"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}