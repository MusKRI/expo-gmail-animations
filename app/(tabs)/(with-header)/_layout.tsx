import { Stack } from "expo-router";
import { View } from "react-native";
import { ComposeButton } from "@/core/components/compose-button";
import { CustomHeader } from "@/core/components/custom-header";

export default function WithHeaderLayout() {
  return (
    <View className="flex-1 relative">
      <CustomHeader />
      <ComposeButton />
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="index" />
      </Stack>
    </View>
  );
}
