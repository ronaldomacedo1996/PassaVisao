import { router } from "expo-router";
import { useEffect, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { BrandMark } from "@/components/pv/BrandMark";
import { Chip } from "@/components/pv/Chip";
import { Field } from "@/components/pv/Field";
import { SegmentedControl } from "@/components/native";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Text } from "@/components/ui/Text";
import { supabase } from "@/integrations/supabase/client";
import { useAppState } from "@/lib/app-state";
import { readable } from "@/lib/layout";
import { signIn, useSession } from "@/lib/supabase-auth";
import { fonts, space, useThemeColors } from "@/lib/theme";

type Mode = "entrar" | "criar";
type AccountType = "morador" | "comerciante";

export default function EntrarScreen() {
  const c = useThemeColors();
  const insets = useSafeAreaInsets();
  const { session } = useSession();
  const { neighborhoods, bairroId, links } = useAppState();
  const [mode, setMode] = useState<Mode>("entrar");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [neighborhoodId, setNeighborhoodId] = useState<string | null>(bairroId);
  const [accountType, setAccountType] = useState<AccountType>("morador");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  // Signed in (here or by the confirmation link): go back to what the person was doing.
  useEffect(() => {
    if (session) router.back();
  }, [session]);

  const cleanEmail = email.trim().toLowerCase();
  const emailOk = /^\S+@\S+\.\S+$/.test(cleanEmail);

  async function submit() {
    setError(null);
    setNotice(null);
    if (!emailOk) return setError("Digite um e-mail válido.");
    if (password.length < 8) return setError("A senha precisa ter pelo menos 8 caracteres.");
    if (mode === "criar" && name.trim().length < 2) return setError("Digite seu nome.");
    setBusy(true);
    try {
      if (mode === "entrar") {
        await signIn(cleanEmail, password);
      } else {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              display_name: name.trim(),
              phone: phone.trim(),
              neighborhood_id: neighborhoodId ?? "",
              account_type: accountType,
            },
          },
        });
        if (signUpError) throw signUpError;
        if (!data.session) {
          setNotice(`Enviamos um link de confirmação para ${cleanEmail}. Abra o e-mail, confirme e depois entre aqui.`);
          setMode("entrar");
          setPassword("");
        }
      }
    } catch (cause) {
      const message = cause instanceof Error ? cause.message.toLowerCase() : "";
      if (message.includes("invalid login")) setError("E-mail ou senha incorretos.");
      else if (message.includes("not confirmed")) setError("Confirme seu e-mail pelo link que enviamos antes de entrar.");
      else if (message.includes("already registered")) setError("Este e-mail já tem conta. Use Entrar.");
      else if (message.includes("password")) setError("Escolha uma senha mais forte, com letras e números.");
      else setError("Não deu para continuar agora. Confira sua internet e tente de novo.");
    } finally {
      setBusy(false);
    }
  }

  async function forgot() {
    setError(null);
    setNotice(null);
    if (!emailOk) return setError("Digite seu e-mail acima para receber o link de nova senha.");
    if (!links) return setError("Não deu para pedir a nova senha agora. Tente de novo em instantes.");
    setBusy(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(cleanEmail, { redirectTo: links.resetPassword });
    setBusy(false);
    if (resetError) setError("Não deu para enviar o link agora. Tente de novo em instantes.");
    else setNotice(`Se ${cleanEmail} tiver conta, o link para criar uma nova senha chega em instantes.`);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} className="bg-background">
      <ScrollView
        contentInsetAdjustmentBehavior="automatic"
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[readable, { padding: space.margin, paddingBottom: insets.bottom + space.pause, gap: space.inset }]}
      >
        <View className="flex-row items-center gap-item">
          <BrandMark size={48} />
          <View className="flex-1">
            <Text style={{ fontFamily: fonts.display, fontSize: 28, lineHeight: 32, letterSpacing: -0.6, color: c.foreground }}>
              PassaVisão
            </Text>
            <Text className="text-[15px] text-muted-foreground">O comércio do seu bairro na sua mão!</Text>
          </View>
        </View>

        <SegmentedControl
          options={[
            { label: "Entrar", value: "entrar" },
            { label: "Criar conta", value: "criar" },
          ]}
          value={mode}
          onChange={(next) => {
            setMode(next);
            setError(null);
          }}
        />

        {notice ? (
          <View className="rounded-control bg-secondary p-inset">
            <Text className="text-[15px] text-foreground">{notice}</Text>
          </View>
        ) : null}

        {mode === "criar" ? (
          <Field label="Nome">
            <Input value={name} onChangeText={setName} placeholder="Como os vizinhos te conhecem" textContentType="name" autoComplete="name" accessibilityLabel="Nome" />
          </Field>
        ) : null}

        <Field label="E-mail">
          <Input
            value={email}
            onChangeText={setEmail}
            placeholder="voce@email.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
            textContentType="emailAddress"
            autoComplete="email"
            accessibilityLabel="E-mail"
          />
        </Field>

        {mode === "criar" ? (
          <Field label="Telefone (WhatsApp)">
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
        ) : null}

        <Field label="Senha">
          <Input
            value={password}
            onChangeText={setPassword}
            placeholder={mode === "criar" ? "Pelo menos 8 caracteres" : "Sua senha"}
            secureTextEntry
            textContentType={mode === "criar" ? "newPassword" : "password"}
            autoComplete={mode === "criar" ? "new-password" : "current-password"}
            accessibilityLabel="Senha"
          />
        </Field>

        {mode === "criar" ? (
          <>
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
          </>
        ) : null}

        {error ? <Text className="text-[15px] text-destructive">{error}</Text> : null}

        <Button disabled={busy} onPress={submit} className="min-h-[52px] rounded-full">
          {busy ? "Um instante…" : mode === "entrar" ? "Entrar" : "Criar minha conta"}
        </Button>

        {mode === "entrar" ? (
          <Pressable accessibilityRole="button" onPress={forgot} className="min-h-[44px] items-center justify-center active:opacity-60">
            <Text className="text-[15px] font-semibold text-primary">Esqueci minha senha</Text>
          </Pressable>
        ) : (
          <Pressable
            accessibilityRole="link"
            onPress={() => router.push("/privacidade")}
            className="min-h-[44px] items-center justify-center active:opacity-60"
          >
            <Text className="text-center text-[13px] text-muted-foreground">
              Ao criar a conta você concorda com a nossa política de privacidade. Toque para ler.
            </Text>
          </Pressable>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}