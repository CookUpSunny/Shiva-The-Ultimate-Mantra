import React, { useState, useEffect } from "react";
import { StyleSheet } from "react-native";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { PremiumProvider } from "@/lib/premium";
import { ImageryProvider, useImagery } from "@/lib/imagery";
import { ThemeProvider, useTheme } from "@/lib/theme-context";
import {
  useFonts,
  Cinzel_400Regular,
  Cinzel_700Bold,
} from "@expo-google-fonts/cinzel";
import {
  Quicksand_400Regular,
  Quicksand_500Medium,
  Quicksand_600SemiBold,
} from "@expo-google-fonts/quicksand";
import {
  Poppins_400Regular,
  Poppins_600SemiBold,
} from "@expo-google-fonts/poppins";

import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/query-client";

import RootStackNavigator from "@/navigation/RootStackNavigator";
import { SacredDoors } from "@/components/divine/SacredDoors";
import { DivineArt } from "@/constants/divine";
import { ErrorBoundary } from "@/components/ErrorBoundary";

SplashScreen.preventAutoHideAsync();

const NavTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: "#07050D" },
};

// Classic imagery opens through the blue door, modern-day imagery through the teal one.
function TempleDoors({ onOpened }: { onOpened: () => void }) {
  const { style } = useImagery();
  return (
    <SacredDoors
      onOpened={onOpened}
      art={style === "modern" ? DivineArt.doorModern : DivineArt.door}
    />
  );
}

function AppInner() {
  const { isDark } = useTheme();
  return (
    <>
      <RootStackNavigator />
      <StatusBar style={isDark ? "light" : "dark"} />
    </>
  );
}

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const [fontsLoaded, fontError] = useFonts({
    Cinzel_400Regular,
    Cinzel_700Bold,
    Quicksand_400Regular,
    Quicksand_500Medium,
    Quicksand_600SemiBold,
    Poppins_400Regular,
    Poppins_600SemiBold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          <PremiumProvider>
            <ImageryProvider>
              <SafeAreaProvider>
                <GestureHandlerRootView style={styles.root}>
                  <KeyboardProvider>
                    {/* The app renders behind the temple doors, so opening
                      them reveals the main menu itself. */}
                    <NavigationContainer theme={NavTheme}>
                      <AppInner />
                    </NavigationContainer>
                    {showSplash ? (
                      <TempleDoors onOpened={handleSplashComplete} />
                    ) : null}
                  </KeyboardProvider>
                </GestureHandlerRootView>
              </SafeAreaProvider>
            </ImageryProvider>
          </PremiumProvider>
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#07050D",
  },
});
