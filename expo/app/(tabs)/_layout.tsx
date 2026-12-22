import { NativeTabs } from "expo-router/native-tabs";
import { View } from "react-native";

import { usePlatformTabsOptions } from "@/components/native";
import { TabActionFab } from "@/components/tab-action";
import { tabActionTrigger } from "@/components/tab-action-trigger";
import { accent, accentTint, tabAction, tabs } from "@/lib/tabs";

export default function TabsLayout() {
  const platform = usePlatformTabsOptions();
  return (
    <View style={{ flex: 1 }}>
      <NativeTabs {...platform} tintColor={accent} indicatorColor={accentTint} labelVisibilityMode="labeled">
        {tabs.map((tab) => (
          <NativeTabs.Trigger key={tab.name} name={tab.name}>
            <NativeTabs.Trigger.Icon sf={tab.sf} md={tab.md} />
            <NativeTabs.Trigger.Label>{tab.title}</NativeTabs.Trigger.Label>
          </NativeTabs.Trigger>
        ))}
        {tabActionTrigger(tabAction)}
      </NativeTabs>
      <TabActionFab action={tabAction} />
    </View>
  );
}