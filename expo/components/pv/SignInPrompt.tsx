import { router } from "expo-router";
import { View } from "react-native";

import { BrandMark } from "@/components/pv/BrandMark";
import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** Shown where a feature needs an account: says why, and opens sign-in. */
export function SignInPrompt({ title, body }: { title: string; body: string }) {
  return (
    <View className="items-center gap-item px-margin py-pause">
      <BrandMark size={64} />
      <Text accessibilityRole="header" className="pt-stack text-center text-[22px] font-bold text-foreground">
        {title}
      </Text>
      <Text className="text-center text-[15px] text-muted-foreground">{body}</Text>
      <Button className="mt-item self-stretch" onPress={() => router.push("/entrar")}>
        Entrar ou criar conta
      </Button>
    </View>
  );
}