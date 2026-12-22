import { router } from "expo-router";
import { SymbolView } from "expo-symbols";
import { Linking, Pressable, RefreshControl, ScrollView, View } from "react-native";

import { MenuRow } from "@/components/pv/MenuRow";
import { Notice } from "@/components/pv/Notice";
import { ScreenTitle } from "@/components/pv/ScreenTitle";
import { SectionHeader } from "@/components/pv/SectionHeader";
import { Text } from "@/components/ui/Text";
import { getCommunity } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { opportunityKinds, safeLink } from "@/lib/community";
import { formatDeadline } from "@/lib/format";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { useTabInsets } from "@/lib/tab-insets";
import { hairline, space, useThemeColors } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

export default function ComunidadeScreen() {
  const c = useThemeColors();
  const insets = useTabInsets();
  const { bairro, bairroId } = useAppState();
  const community = useLoad(() => getCommunity(bairroId ? { neighborhoodId: bairroId } : {}), `community:${bairroId ?? "all"}`);
  const opportunities = community.data?.opportunities ?? [];

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      refreshControl={<RefreshControl refreshing={community.refreshing} onRefresh={community.reload} tintColor={c.primary} />}
      contentContainerStyle={[readable, { paddingTop: insets.top + space.inset, paddingBottom: insets.bottom }]}
    >
      <View className="px-margin">
        <ScreenTitle>Comunidade</ScreenTitle>
        <Text className="pt-inline text-[15px] text-muted-foreground">{bairro ? bairro.name : "Todos os bairros"}</Text>
        <View className="pt-inset">
          <MenuRow first icon="storefront" label="Comércio local" detail="Lojas e negócios do bairro" onPress={() => router.push("/comercios")} />
          <MenuRow icon="wrench" label="Serviços e profissionais" detail="Eletricistas, manicures, diaristas e mais" onPress={() => router.push("/profissionais")} />
          <MenuRow icon="book" label="Entenda seus direitos e serviços" detail="Perguntas e respostas com fontes oficiais" onPress={() => router.push("/direitos")} />
        </View>
      </View>

      <View className="pt-group">
        <SectionHeader title="Oportunidades do bairro" />
        {community.state === "loading" ? (
          <View className="gap-item px-margin">
            <View className="h-[72px] rounded-card bg-muted" />
            <View className="h-[72px] rounded-card bg-muted" />
          </View>
        ) : null}
        {community.state === "error" ? (
          <Notice title="Não deu para carregar" body="Confira sua internet e tente de novo." action={{ label: "Tentar de novo", onPress: community.reload }} />
        ) : null}
        {community.state === "ready" && opportunities.length === 0 ? (
          <Notice title="Nenhuma oportunidade por enquanto" body="Cursos, vagas, feiras e ações do bairro aparecem aqui." />
        ) : null}
        <View className="px-margin">
          {opportunities.map((item, index) => {
            const link = safeLink(item.officialUrl);
            const deadline = formatDeadline(item.deadline);
            return (
              <View
                key={item.id}
                className="gap-inline py-inset"
                style={index > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}
              >
                <Text className="text-[13px] font-semibold text-primary">
                  {opportunityKinds[item.kind] ?? "Oportunidade"}
                  {item.isOfficial ? " · fonte oficial" : ""}
                  {item.isDemo ? " · exemplo" : ""}
                </Text>
                <Text className="text-[17px] font-semibold leading-[22px] text-foreground">{item.title}</Text>
                <Text className="text-[15px] leading-5 text-foreground">{item.description}</Text>
                <Text className="text-[13px] text-muted-foreground">
                  {[item.institution, item.locality, deadline ? `até ${deadline}` : null].filter(Boolean).join(" · ")}
                </Text>
                {link ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => void Linking.openURL(link)}
                    className="min-h-[44px] flex-row items-center gap-stack active:opacity-60"
                  >
                    <SymbolView {...symbolProps("link")} size={16} tintColor={c.primary} />
                    <Text className="text-[15px] font-semibold text-primary">Abrir link oficial</Text>
                  </Pressable>
                ) : null}
              </View>
            );
          })}
        </View>
      </View>
    </ScrollView>
  );
}