import React, { useState, useEffect } from "react";
import { StyleSheet, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { AppStripeProvider } from "@/lib/stripe-provider";
import { PremiumProvider } from "@/lib/premium";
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
import { queryClient, getApiUrl } from "@/lib/query-client";

import RootStackNavigator from "@/navigation/RootStackNavigator";
import SplashScreenComponent from "@/screens/SplashScreen";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import { AppColors } from "@/constants/theme";

SplashScreen.preventAutoHideAsync();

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
  const [stripeKey, setStripeKey] = useState<string | null>(null);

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

  useEffect(() => {
    async function fetchStripeKey() {
      try {
        const baseUrl = getApiUrl();
        const url = new URL("/api/stripe/publishable-key", baseUrl);
        const res = await fetch(url.toString());
        const data = await res.json();
        if (data.publishableKey) {
          setStripeKey(data.publishableKey);
        }
      } catch (err) {
        console.warn("Could not fetch Stripe publishable key:", err);
      }
    }
    fetchStripeKey();
  }, []);

  const handleSplashComplete = () => {
    setShowSplash(false);
  };

  if (!fontsLoaded && !fontError) {
    return null;
  }

  const appContent = (
    <SafeAreaProvider>
      <GestureHandlerRootView style={styles.root}>
        <KeyboardProvider>
          {showSplash ? (
            <SplashScreenComponent onAnimationComplete={handleSplashComplete} />
          ) : (
            <NavigationContainer>
              <AppInner />
            </NavigationContainer>
          )}
        </KeyboardProvider>
      </GestureHandlerRootView>
    </SafeAreaProvider>
  );

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <ThemeProvider>
          {stripeKey ? (
            <AppStripeProvider publishableKey={stripeKey}>
              <PremiumProvider>
                {appContent}
              </PremiumProvider>
            </AppStripeProvider>
          ) : (
            <PremiumProvider>
              {appContent}
            </PremiumProvider>
          )}
        </ThemeProvider>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
});
