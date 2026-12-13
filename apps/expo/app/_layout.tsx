import { blocks, componentTitle } from "@/catalog";
import { ThemeToggle } from "@/components/theme-toggle";
import "@repo/tetra-ui/globals.css";
import { ThemeProvider } from "@repo/tetra-ui/components/theme";
import { Toaster } from "@repo/tetra-ui/components/toast";
import { Stack } from "expo-router";
import {
  DarkTheme,
  DefaultTheme,
  getFocusedRouteNameFromRoute,
  ThemeProvider as NavigationThemeProvider,
} from "expo-router/react-navigation";
import { configureReanimatedLogger } from "react-native-reanimated";
import { SafeAreaListener } from "react-native-safe-area-context";
import { Uniwind, useUniwind } from "uniwind";

export const unstable_settings = {
  // Keep a route back to the catalog when opening a deep link.
  anchor: "index",
};

export default function RootLayout() {
  const { theme } = useUniwind();
  const navigationTheme = theme === "dark" ? DarkTheme : DefaultTheme;

  return (
    <ThemeProvider>
      <NavigationThemeProvider value={navigationTheme}>
        <SafeAreaListener
          onChange={({ insets }) => {
            Uniwind.updateInsets(insets);
          }}
        >
          <Stack
            screenOptions={{
              headerBackButtonDisplayMode: "minimal",
              headerRight: ThemeToggle,
            }}
          >
            <Stack.Screen name="index" options={{ title: "tetra-ui" }} />
            <Stack.Screen
              name="components"
              options={({ route }) => ({
                title: componentTitle(
                  getFocusedRouteNameFromRoute(route) ?? "Components"
                ),
              })}
            />
            <Stack.Screen
              name="blocks"
              options={({ route }) => ({
                title:
                  blocks.find(
                    (block) =>
                      block.name === getFocusedRouteNameFromRoute(route)
                  )?.title ?? "Blocks",
              })}
            />
          </Stack>
          <Toaster />
        </SafeAreaListener>
      </NavigationThemeProvider>
    </ThemeProvider>
  );
}

configureReanimatedLogger({
  strict: false, // Reanimated runs in strict mode by default
});
