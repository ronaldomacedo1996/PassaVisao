import type { ReactNode } from "react";
import { View } from "react-native";

import { Text } from "@/components/ui/Text";

/** A form field: its label, the control, and what is wrong with it when something is. */
export function Field({ label, error, children }: { label: string; error?: string | null; children: ReactNode }) {
  return (
    <View className="gap-stack">
      <Text className="text-[15px] font-semibold text-foreground">{label}</Text>
      {children}
      {error ? <Text className="text-[13px] text-destructive">{error}</Text> : null}
    </View>
  );
}