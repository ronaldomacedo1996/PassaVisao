import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Chip } from "@/components/pv/Chip";
import { Field } from "@/components/pv/Field";
import { Notice } from "@/components/pv/Notice";
import { SignInPrompt } from "@/components/pv/SignInPrompt";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { useToast } from "@/components/ui/Toast";
import { getMyProfile, updateMyProfile } from "@/lib/api.gen";
import { useAppState } from "@/lib/app-state";
import { readable } from "@/lib/layout";
import { useSession } from "@/lib/supabase-auth";
import { space } from "@/lib/theme";
import { useLoad } from "@/lib/use-load";

export default function PerfilScreen() {
  const insets = useSafeAreaInsets();
  const toast = useToast();
  const { session, loading } = useSession();
  const { neighborhoods } = useAppState();
  const userId = session?.user.id;
  const profile = useLoad(() => getMyProfile(), `profile-edit:${userId ?? "guest"}`, Boolean(userId));
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState<string | null>(null);
  const [accountType, setAccountType] = useState<"morador" | "comerciante">("morador");
  const [filled, setFilled] = useState(false);
  const [state, setState] = useState<"idle" | "saving">("idle");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!profile.data || filled) return;
    setName(profile.data.displayName);
    setPhone(profile.data.phone ?? "");
    setNeighborhoodId(profile.data.neighborhoodId);
    setAccountType(profile.data.accountType === "comerciante" ? "comerciante" : "morador");
    setFilled(true);
  }, [profile.data, filled]);

  if (!loading && !session) {
    return (
      <ScrollView className="bg-background" contentInsetAdjustmentBehavior="automatic">
        <SignInPrompt title="Seu perfil fica aqui" body="Entre na sua conta para editar seus dados." />
      </ScrollView>
    );
  }
  if (profile.state === "error") {
    return (
      <View className="flex-1 bg-background">
        <Notice title="Não deu para abrir seu perfil" body="Confira sua internet e tente de novo." action={{ label: "Tentar de novo", onPress: profile.reload }} />
      </View>
    );
  }

  async function save() {
    setError(null);
    if (name.trim().length < 2) return setError("Digite seu nome.");
    setState("saving");
    try {
      await updateMyProfile({ displayName: name.trim(), phone: phone.trim() || null, neighborhoodId, accountType });
      toast.show({ message: "Perfil salvo" });
      router.back();
    } catch {
      setState("idle");
      setError("Não deu para salvar agora. Confira sua internet e tente de novo.");
    }
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          readable,
          { padding: space.margin, paddingBottom: insets.bottom + space.pause, gap: space.margin, opacity: filled ? 1 : 0.5 },
        ]}
      >
        <Field label="Nome">
          <Input value={name} onChangeText={setName} textContentType="name" autoComplete="name" accessibilityLabel="Nome" />
        </Field>
        <Field label="Telefone (não aparece no seu perfil)">
          <Input
            value={phone}
            onChangeText={setPhone}
            placeholder="(84) 90000-0000"
            keyboardType="phone-pad"
            textContentType="telephoneNumber"
            autoComplete="tel"
            accessibilityLabel="Telefone"
          />
        </Field>
        <Field label="Seu bairro">
          <View className="flex-row flex-wrap gap-stack">
            {neighborhoods.map((n) => (
              <Chip key={n.id} label={n.name} selected={neighborhoodId === n.id} onPress={() => setNeighborhoodId(n.id)} />
            ))}
          </View>
        </Field>
        <Field label="Tipo de perfil">
          <View className="flex-row flex-wrap gap-stack">
            <Chip label="Morador" selected={accountType === "morador"} onPress={() => setAccountType("morador")} />
            <Chip label="Comerciante" selected={accountType === "comerciante"} onPress={() => setAccountType("comerciante")} />
          </View>
        </Field>
        {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}
        <Button disabled={state === "saving" || !filled} onPress={save} className="min-h-[52px] rounded-full">
          {state === "saving" ? "Salvando…" : "Salvar perfil"}
        </Button>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}