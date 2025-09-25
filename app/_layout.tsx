import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "@react-navigation/native";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";

import "../styles/globals.css";

import { useColorScheme } from "@/core/hooks/use-color-scheme";
import { AnimatedScrollListProvider } from "@/core/providers/animated-scroll-list-provider";

export const unstable_settings = {
  anchor: "(tabs)",
};

export default function RootLayout() {
  const colorScheme = useColorScheme();

  return (
    <SafeAreaProvider>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AnimatedScrollListProvider>
          <ThemeProvider
            value={
              colorScheme === "dark"
                ? {
                    ...DarkTheme,
                    colors: { ...DarkTheme.colors, background: "#271d1c" },
                  }
                : {
                    ...DefaultTheme,
                    colors: { ...DefaultTheme.colors, background: "#fff" },
                  }
            }
          >
            <Stack>
              <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            </Stack>
            <StatusBar style="auto" />
          </ThemeProvider>
        </AnimatedScrollListProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );
}
