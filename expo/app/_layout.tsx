// Gesture handler must load before navigation modules (Expo Router requirement).
import { GestureHandlerRootView } from "react-native-gesture-handler";
import "../global.css";
import { BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold, useFonts } from "@expo-google-fonts/bricolage-grotesque";
import Constants from "expo-constants";
import { Stack, ThemeProvider } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colorScheme } from "nativewind";
import { useLayoutEffect } from "react";
import { Platform } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";

import { LovablePreviewErrorReporter } from "../components/lovable-preview-error-reporter";
import { isEmbeddedWeb, LovablePreviewSafeArea } from "../components/lovable-preview-safe-area";
import { LovablePreviewTextSelection } from "../components/lovable-preview-text-selection";
import { LovableSimulatorGuard } from "../components/lovable-simulator-guard";
import { platformStackOptions } from "../components/native/stackOptions";
import { OSBridge } from "../components/os/OSBridge";
import { LovableApiGate } from "../components/lovable-api-gate";
import { ExpandHost } from "../components/ui/ExpandCard";
import { AppStateProvider } from "../lib/app-state";
import { ReduceMotionSync, useEntranceReady } from "../lib/motion";
import { navigationThemes, useAppColorScheme } from "../lib/theme";
import { ToastHost } from "../components/ui/Toast";

// Only Quick view has a document; the phone's type check has no DOM types.
declare const document: {
  documentElement: { classList: { toggle(token: string, force?: boolean): void } };
};

const userInterfaceStyle = Constants.expoConfig?.userInterfaceStyle ?? "light";

// A screen opened directly by a reload gets the home screen under it, so back works.
// Resolved from existing routes: an anchor naming a missing route throws on launch.
const homeRoutes =
  __DEV__ && isEmbeddedWeb
    ? require.context("./", true, /^\.\/(?:(?:\([^/]+\)\/)?index|\([^/]+\)\/_layout)\.[jt]sx?$/)
    : null;

/** Returns the route name of the app's home screen, or undefined when there is no single one. */
function findHomeRoute(routeFiles: string[]): string | undefined {
  const groups = routeFiles
    .filter((file) => /\/index\.[jt]sx?$/.test(file))
    .map((file) => /^\.\/(\([^/]+\))\//.exec(file)?.[1]);
  if (groups.includes(undefined)) return "index";
  if (groups.length !== 1) return undefined;
  // A group without its own _layout names its home route "(group)/index".
  const group = groups[0];
  // Expo Router splits an array group such as "(home,search)" into routes named per member.
  if (group?.includes(",")) return undefined;
  return routeFiles.some((file) => file.startsWith(`./${group}/_layout.`)) ? group : `${group}/index`;
}

export const unstable_settings = {
  get anchor() {
    return homeRoutes ? findHomeRoute(homeRoutes.keys()) : undefined;
  },
};

export default function RootLayout() {
  const scheme = useAppColorScheme();
  const entranceReady = useEntranceReady();
  const [fontsLoaded, fontsFailed] = useFonts({ BricolageGrotesque_700Bold, BricolageGrotesque_800ExtraBold });

  useLayoutEffect(() => {
    // Native applies app.json's userInterfaceStyle itself; on web nothing reads it, so seed NativeWind's store.
    if (Platform.OS !== "web") return;
    colorScheme.set(userInterfaceStyle === "automatic" ? "system" : userInterfaceStyle);
  }, []);

  useLayoutEffect(() => {
    // NativeWind's web store follows the OS while unpinned but only toggles <html>'s `dark` class from set().
    if (Platform.OS !== "web") return;
    document.documentElement.classList.toggle("dark", scheme === "dark");
  }, [scheme]);

  // A few milliseconds on Android and web, while storage answers which screens have had their entrance.
  if (!entranceReady || (!fontsLoaded && !fontsFailed)) return null;

  return (
    // Native gesture components need this root, and Expo Router does not provide it.
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <LovablePreviewErrorReporter>
          <LovablePreviewSafeArea>
            <LovableSimulatorGuard>
              <ThemeProvider value={navigationThemes[scheme]}>
                <LovablePreviewTextSelection />
                <ReduceMotionSync />
                <OSBridge />
                <StatusBar style="auto" />
                <AppStateProvider>
                  <ExpandHost>
                    <LovableApiGate>
                      <Stack
                        screenOptions={{
                          headerShown: false,
                          headerBackButtonDisplayMode: "minimal",
                          headerShadowVisible: false,
                          ...platformStackOptions,
                        }}
                      >
                        <Stack.Screen name="(tabs)" />
                        <Stack.Screen name="anunciar" options={{ headerShown: true, title: "Anunciar grátis" }} />
                        <Stack.Screen name="entrar" options={{ headerShown: true, title: "Sua conta" }} />
                        <Stack.Screen name="meus-anuncios" options={{ headerShown: true, title: "Meus anúncios" }} />
                        <Stack.Screen name="favoritos" options={{ headerShown: true, title: "Favoritos" }} />
                        <Stack.Screen name="perfil" options={{ headerShown: true, title: "Editar perfil" }} />
                        <Stack.Screen name="comercios" options={{ headerShown: true, title: "Comércio local" }} />
                        <Stack.Screen name="profissionais" options={{ headerShown: true, title: "Profissionais" }} />
                        <Stack.Screen name="direitos" options={{ headerShown: true, title: "Direitos e serviços" }} />
                        <Stack.Screen name="privacidade" options={{ headerShown: true, title: "Privacidade" }} />
                        <Stack.Screen name="excluir-conta" options={{ headerShown: true, title: "Excluir conta" }} />
                        <Stack.Screen
                          name="bairro"
                          options={{
                            headerShown: true,
                            title: "Escolha seu bairro",
                            presentation: "formSheet",
                            sheetAllowedDetents: [0.6, 1],
                            sheetGrabberVisible: true,
                          }}
                        />
                        <Stack.Screen
                          name="denunciar"
                          options={{
                            headerShown: true,
                            title: "Denunciar anúncio",
                            presentation: "formSheet",
                            sheetAllowedDetents: [0.75, 1],
                            sheetGrabberVisible: true,
                          }}
                        />
                      </Stack>
                    </LovableApiGate>
                  </ExpandHost>
                </AppStateProvider>
                <ToastHost />
              </ThemeProvider>
            </LovableSimulatorGuard>
          </LovablePreviewSafeArea>
        </LovablePreviewErrorReporter>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}