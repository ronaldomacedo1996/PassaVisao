import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";
import { deleteMyAccount } from "@/lib/api.gen";
import { readable } from "@/lib/layout";
import { signOut } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";

export default function ExcluirContaScreen() {
  const [state, setState] = useState<"idle" | "deleting" | "error">("idle");

  async function remove() {
    setState("deleting");
    try {
      await deleteMyAccount();
      await signOut();
      router.dismissAll();
    } catch {
      setState("error");
    }
  }

  return (
    <ScrollView
      className="bg-background"
      contentInsetAdjustmentBehavior="automatic"
      contentContainerStyle={[readable, { padding: space.margin, gap: space.inset }]}
    >
      <Text accessibilityRole="header" className="text-[22px] font-bold text-foreground">
        Excluir sua conta apaga tudo
      </Text>
      <Text className="text-[17px] leading-6 text-foreground">
        Seu perfil, seus anúncios, fotos, favoritos e denúncias são apagados de vez. Não dá para desfazer.
      </Text>
      {state === "error" ? (
        <Text className="text-[15px] text-destructive">Não deu para excluir agora. Confira sua internet e tente de novo.</Text>
      ) : null}
      <Pressable
        accessibilityRole="button"
        disabled={state === "deleting"}
        onPress={remove}
        className="mt-item min-h-[52px] items-center justify-center rounded-full bg-destructive active:opacity-80"
      >
        <Text className="text-[17px] font-bold text-destructive-foreground">
          {state === "deleting" ? "Excluindo…" : "Excluir minha conta"}
        </Text>
      </Pressable>
      <Button variant="ghost" onPress={() => router.back()}>
        Manter minha conta
      </Button>
    </ScrollView>
  );
}