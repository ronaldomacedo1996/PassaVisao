import { Platform } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { useTabBarClearance } from "@/components/floating-tab-bar";

import { space } from "./theme";

/** Padding a tab screen's scroll content needs: iPhone's native tab bar insets it already. */
export function useTabInsets(): { top: number; bottom: number } {
  const insets = useSafeAreaInsets();
  const clearance = useTabBarClearance();
  return {
    top: Platform.OS === "ios" ? 0 : insets.top,
    // Android's floating action button sits over the last row unless the list ends above it.
    bottom: clearance + space.group + (Platform.OS === "android" ? 72 : 0),
  };
}