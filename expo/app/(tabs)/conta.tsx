import { router } from "expo-router";
import { ScrollView, View } from "react-native";

import { MenuRow } from "@/components/pv/MenuRow";
import { ScreenTitle } from "@/components/pv/ScreenTitle";
import { SignInPrompt } from "@/components/pv/SignInPrompt";
import { Text } from "@/components/ui/Text";
import { getMyProfile } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { readable } from "@/lib/layout";
import { signOut, useSession } from "@/lib/supabase-auth";
import { useTabInsets } from "@/lib/tab-insets";
import { brand, fonts, space } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

export default function ContaScreen() {
  const insets = useTabInsets();
  const { session, loading } = useSession();
  const { neighborhoods } = useAppState();
  const userId = session?.user.id;
  const profile = useLoad(() => getMyProfile(), `profile:${userId ?? "guest"}`, Boolean(userId));
  const name = profile.data?.displayName?.trim() || session?.user.email || "";
  const bairro = neighborhoods.find((n) => n.id === profile.data?.neighborhoodId)?.name;

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { paddingTop: insets.top + space.inset, paddingBottom: insets.bottom, paddingHorizontal: space.margin }]}
    >
      <ScreenTitle>Conta</ScreenTitle>

      {loading ? (
        <View className="mt-margin h-[72px] rounded-card bg-muted" />
      ) : session ? (
        <>
          <View className="flex-row items-center gap-item py-margin">
            <View className="h-[64px] w-[64px] items-center justify-center rounded-full" style={{ backgroundColor: brand.magenta }}>
              <Text style={{ fontFamily: fonts.display, fontSize: 28, color: brand.onBrand }}>
                {(name[0] ?? "P").toUpperCase()}
              </Text>
            </View>
            <View className="flex-1">
              <Text className="text-[22px] font-bold leading-7 text-foreground">{name}</Text>
              <Text className="text-[15px] text-muted-foreground">
                {profile.data?.accountType === "comerciante" ? "Comerciante" : "Morador"}
                {bairro ? ` em ${bairro}` : ""}
              </Text>
            </View>
          </View>
          <MenuRow first icon="tag" label="Meus anúncios" detail="Editar, pausar ou marcar como vendido" onPress={() => router.push("/meus-anuncios")} />
          <MenuRow icon="heart" label="Favoritos" onPress={() => router.push("/favoritos")} />
          <MenuRow icon="person" label="Editar perfil" detail="Nome, telefone, bairro e tipo de perfil" onPress={() => router.push("/perfil")} />
        </>
      ) : (
        <SignInPrompt
          title="Entre para anunciar e favoritar"
          body="Você pode ver os anúncios do bairro sem conta. Para publicar, guardar favoritos e denunciar, entre ou crie a sua."
        />
      )}

      <View className="pt-group">
        <MenuRow first icon="book" label="Entenda seus direitos e serviços" onPress={() => router.push("/direitos")} />
        <MenuRow icon="lock" label="Privacidade" onPress={() => router.push("/privacidade")} />
      </View>

      {session ? (
        <View className="pt-group">
          <MenuRow first icon="rectangle.portrait.and.arrow.right" label="Sair" onPress={() => void signOut()} />
          <MenuRow icon="trash" destructive label="Excluir conta" onPress={() => router.push("/excluir-conta")} />
        </View>
      ) : null}
    </ScrollView>
  );
}