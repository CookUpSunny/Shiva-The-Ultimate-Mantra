import React from "react";
import { Pressable, View, StyleSheet } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import MeditateScreen from "@/screens/MeditateScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { ThemedText } from "@/components/ThemedText";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { AppColors, BorderRadius } from "@/constants/theme";
import { usePremium } from "@/lib/premium";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

export type MeditateStackParamList = {
  Meditate: undefined;
};

const Stack = createNativeStackNavigator<MeditateStackParamList>();

function PremiumBadge() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { isPremium } = usePremium();

  if (isPremium) {
    return (
      <View style={badgeStyles.proBadge}>
        <Feather name="award" size={12} color={AppColors.gold} />
        <ThemedText style={badgeStyles.proText}>PRO</ThemedText>
      </View>
    );
  }

  return (
    <Pressable
      onPress={() => navigation.navigate("Premium")}
      style={badgeStyles.upgradeBadge}
      testID="button-premium-badge"
    >
      <Feather name="star" size={14} color={AppColors.gold} />
    </Pressable>
  );
}

function SettingsButton() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  return (
    <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
      <PremiumBadge />
      <Pressable 
        onPress={() => navigation.navigate("Settings")}
        style={{ padding: 8 }}
      >
        <Feather name="settings" size={22} color="rgba(255,255,255,0.85)" />
      </Pressable>
    </View>
  );
}

const badgeStyles = StyleSheet.create({
  proBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: "rgba(212, 168, 67, 0.3)",
  },
  proText: {
    fontSize: 10,
    fontWeight: "700",
    color: AppColors.gold,
    letterSpacing: 0.5,
  },
  upgradeBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    borderWidth: 1,
    borderColor: "rgba(212, 168, 67, 0.3)",
    justifyContent: "center",
    alignItems: "center",
  },
});

export default function MeditateStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Meditate"
        component={MeditateScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Shiva Meditation" />,
          headerRight: () => <SettingsButton />,
          headerTransparent: false,
          headerStyle: { backgroundColor: "rgb(12, 12, 22)" },
          headerTintColor: "#FFFFFF",
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#050508" },
        }}
      />
    </Stack.Navigator>
  );
}
