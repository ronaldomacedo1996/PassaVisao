import { View } from "react-native";

import { Button } from "@/components/ui/Button";
import { Text } from "@/components/ui/Text";

/** A short plain-language state: nothing here yet, or something that failed and can be tried again. */
export function Notice({ title, body, action }: { title: string; body?: string; action?: { label: string; onPress: () => void } }) {
  return (
    <View className="items-center gap-stack px-margin py-pause">
      <Text accessibilityRole="header" className="text-center text-[22px] font-bold text-foreground">
        {title}
      </Text>
      {body ? <Text className="text-center text-[15px] text-muted-foreground">{body}</Text> : null}
      {action ? (
        <Button className="mt-item px-group" onPress={action.onPress}>
          {action.label}
        </Button>
      ) : null}
    </View>
  );
}