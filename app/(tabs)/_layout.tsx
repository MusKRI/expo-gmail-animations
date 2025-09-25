import { Tabs } from "expo-router";
import { CustomTabBar, Tab } from "@/core/components/custom-tab-bar";

export default function TabsLayout() {
  return (
    <Tabs
      initialRouteName={Tab.Inbox}
      screenOptions={{ headerShown: false, tabBarShowLabel: false }}
      tabBar={(props) => <CustomTabBar {...props} />}
    >
      <Tabs.Screen name={Tab.Inbox} />
      <Tabs.Screen name={Tab.Meet} />
    </Tabs>
  );
}
