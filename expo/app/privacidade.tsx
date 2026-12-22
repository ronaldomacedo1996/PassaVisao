import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Text } from "@/components/ui/Text";
import { readable } from "@/lib/layout";
import { space } from "@/lib/theme";

const sections = [
  {
    title: "O que guardamos",
    body: "Nome, e-mail, telefone, bairro e tipo de perfil informados no cadastro; os anúncios, fotos, favoritos e denúncias que você cria.",
  },
  {
    title: "O que fica público",
    body: "Seu nome de exibição, bairro e seus anúncios. O número de WhatsApp só aparece em um anúncio quando você autoriza. Seu telefone de cadastro e seu e-mail não são exibidos.",
  },
  {
    title: "Para que usamos",
    body: "Para mostrar anúncios e oportunidades do seu bairro, permitir o contato entre vizinhos e moderar conteúdos denunciados. Não vendemos seus dados.",
  },
  {
    title: "Como excluir",
    body: "Em Conta, toque em Excluir conta. Sua conta, seus anúncios, fotos e favoritos são apagados.",
  },
];

export default function PrivacidadeScreen() {
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.group, gap: space.margin }]}
    >
      {sections.map((section) => (
        <View key={section.title} className="gap-stack">
          <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
            {section.title}
          </Text>
          <Text className="text-[17px] leading-6 text-foreground">{section.body}</Text>
        </View>
      ))}
    </ScrollView>
  );
}