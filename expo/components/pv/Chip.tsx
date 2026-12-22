import { Pressable } from "react-native";

import { Text } from "@/components/ui/Text";
import { tick } from "@/lib/haptics";
import { cn } from "@/lib/utils";

interface ChipProps {
  label: string;
  selected?: boolean;
  onPress: () => void;
}

/** A filter or choice pill; the selected one is filled with the accent. */
export function Chip({ label, selected, onPress }: ChipProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: Boolean(selected) }}
      onPress={() => {
        tick();
        onPress();
      }}
      className={cn(
        "min-h-[44px] items-center justify-center rounded-full px-4 active:opacity-80",
        selected ? "bg-primary" : "bg-secondary",
      )}
    >
      <Text className={cn("text-[15px] font-semibold", selected ? "text-primary-foreground" : "text-foreground")}>
        {label}
      </Text>
    </Pressable>
  );
}