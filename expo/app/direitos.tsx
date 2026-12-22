import { SymbolView } from "expo-symbols";
import { useState } from "react";
import { Linking, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { symbolProps } from "@/lib/symbols";
import { hairline, space, useThemeColors } from "@/lib/theme";

// General guidance only, each answer pointing to the official channel; nothing here promises a benefit or a vacancy.
const topics = [
  {
    question: "Como acessar serviços públicos pela internet?",
    answer:
      "Muitos serviços federais são pedidos pelo portal gov.br, com uma conta única. Antes de informar seus dados, confira se o endereço do site termina em gov.br.",
    link: { label: "Abrir gov.br", url: "https://www.gov.br" },
  },
  {
    question: "Como formalizar um pequeno negócio?",
    answer:
      "Quem trabalha por conta própria pode consultar as regras do Microempreendedor Individual (MEI) no Portal do Empreendedor. O cadastro é feito pelo próprio portal oficial; desconfie de quem cobra para fazer o registro.",
    link: { label: "Abrir o Portal do Empreendedor", url: "https://www.gov.br/empresas-e-negocios/pt-br/empreendedor" },
  },
  {
    question: "Onde aprender sobre empreendedorismo?",
    answer:
      "O Sebrae oferece orientações e cursos para quem quer começar ou melhorar um negócio. Veja no site quais são gratuitos e como se inscrever.",
    link: { label: "Abrir o site do Sebrae", url: "https://sebrae.com.br" },
  },
  {
    question: "Onde procurar atendimento da prefeitura?",
    answer:
      "Serviços municipais, como saúde, assistência social e limpeza urbana, são informados pelos canais oficiais da Prefeitura do Natal.",
    link: { label: "Abrir o site da Prefeitura do Natal", url: "https://www.natal.rn.gov.br" },
  },
  {
    question: "Como participar de iniciativas do bairro?",
    answer:
      "Cursos, feiras e ações comunitárias divulgados no PassaVisão aparecem em Oportunidades do bairro. Publicações de órgãos públicos só levam o selo de fonte oficial quando têm link verificável.",
  },
  {
    question: "Como evitar golpes ao comprar e vender?",
    answer:
      "Combine a entrega em lugar movimentado, veja o produto antes de pagar e não envie códigos recebidos por mensagem. Se um anúncio parecer suspeito, toque em Denunciar na página dele.",
  },
];

export default function DireitosScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const [open, setOpen] = useState<number | null>(0);
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.group }]}
    >
      <Text className="pb-inset text-[15px] leading-5 text-muted-foreground">
        Informação simples e independente, sem ligação com partidos ou governos. Sempre confirme nos canais oficiais.
      </Text>
      {topics.map((topic, index) => {
        const expanded = open === index;
        return (
          <View key={topic.question} style={index > 0 ? { borderTopWidth: hairline, borderTopColor: c.border } : undefined}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded }}
              onPress={() => setOpen(expanded ? null : index)}
              className="min-h-[56px] flex-row items-center gap-item py-item active:opacity-60"
            >
              <Text className="flex-1 text-[17px] font-semibold leading-[22px] text-foreground">{topic.question}</Text>
              <SymbolView {...symbolProps(expanded ? "chevron.up" : "chevron.down")} size={16} tintColor={c.mutedForeground} />
            </Pressable>
            {expanded ? (
              <View className="gap-stack pb-inset">
                <Text className="text-[17px] leading-6 text-foreground">{topic.answer}</Text>
                {topic.link ? (
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => {
                      if (topic.link) void Linking.openURL(topic.link.url);
                    }}
                    className="min-h-[44px] flex-row items-center gap-stack active:opacity-60"
                  >
                    <SymbolView {...symbolProps("link")} size={16} tintColor={c.primary} />
                    <Text className="text-[15px] font-semibold text-primary">{topic.link.label}</Text>
                  </Pressable>
                ) : null}
              </View>
            ) : null}
          </View>
        );
      })}
    </ScrollView>
  );
}