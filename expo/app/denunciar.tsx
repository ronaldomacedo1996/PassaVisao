import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { ScrollView, View } from "react-native";

import { Chip } from "@/components/pv/Chip";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { reportListing, type ReportListingInput } from "@/lib/api.gen";
import { space } from "@/lib/theme";

const reasons: { value: ReportListingInput["reason"]; label: string }[] = [
  { value: "golpe", label: "Parece golpe" },
  { value: "spam", label: "Spam ou repetido" },
  { value: "conteudo_inadequado", label: "Conteúdo inadequado" },
  { value: "produto_proibido", label: "Produto proibido" },
  { value: "outro", label: "Outro motivo" },
];

export default function DenunciarSheet() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const toast = useToast();
  const [reason, setReason] = useState<ReportListingInput["reason"]>("golpe");
  const [details, setDetails] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "error">("idle");

  async function send() {
    setState("sending");
    try {
      await reportListing({ listingId: id, reason, ...(details.trim() ? { details: details.trim() } : {}) });
      toast.show({ message: "Denúncia enviada para análise" });
      router.back();
    } catch {
      setState("error");
    }
  }

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={{ padding: space.margin, gap: space.inset }}
    >
      <Text className="text-[15px] text-muted-foreground">
        A denúncia é analisada pela moderação. O anunciante não vê quem denunciou.
      </Text>
      <View className="flex-row flex-wrap gap-stack">
        {reasons.map((item) => (
          <Chip key={item.value} label={item.label} selected={reason === item.value} onPress={() => setReason(item.value)} />
        ))}
      </View>
      <Input
        value={details}
        onChangeText={setDetails}
        placeholder="Conte o que aconteceu (opcional)"
        multiline
        maxLength={1000}
        accessibilityLabel="Detalhes da denúncia"
        className="min-h-[96px]"
        style={{ textAlignVertical: "top" }}
      />
      {state === "error" ? (
        <Text className="text-[15px] text-destructive">Não deu para enviar a denúncia. Tente de novo.</Text>
      ) : null}
      <Button disabled={state === "sending"} onPress={send}>
        {state === "sending" ? "Enviando…" : "Enviar denúncia"}
      </Button>
    </ScrollView>
  );
}