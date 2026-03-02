import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import MainTabNavigator from "@/navigation/MainTabNavigator";
import ActiveMeditationScreen from "@/screens/ActiveMeditationScreen";
import SettingsScreen from "@/screens/SettingsScreen";
import PremiumScreen from "@/screens/PremiumScreen";
import VisualSettingsScreen from "@/screens/VisualSettingsScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { AppColors } from "@/constants/theme";

export type RootStackParamList = {
  Main: undefined;
  ActiveMeditation: { duration: number | null };
  Settings: undefined;
  Premium: undefined;
  VisualSettings: undefined;
};

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function RootStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Main"
        component={MainTabNavigator}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ActiveMeditation"
        component={ActiveMeditationScreen}
        options={{
          headerShown: false,
          presentation: "fullScreenModal",
          animation: "fade",
        }}
      />
      <Stack.Screen
        name="Settings"
        component={SettingsScreen}
        options={({ navigation }) => ({
          presentation: "modal",
          headerTitle: "Settings",
          headerLeft: () => (
            <Pressable onPress={() => navigation.goBack()} style={{ padding: 8 }}>
              <Feather name="x" size={22} color={AppColors.textPrimary} />
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="Premium"
        component={PremiumScreen}
        options={({ navigation }) => ({
          presentation: "modal",
          headerTitle: "Go Premium",
          headerLeft: () => (
            <Pressable onPress={() => navigation.goBack()} style={{ padding: 8 }}>
              <Feather name="x" size={22} color={AppColors.textPrimary} />
            </Pressable>
          ),
        })}
      />
      <Stack.Screen
        name="VisualSettings"
        component={VisualSettingsScreen}
        options={({ navigation }) => ({
          presentation: "modal",
          headerTitle: "Visual Settings",
          headerLeft: () => (
            <Pressable onPress={() => navigation.goBack()} style={{ padding: 8 }}>
              <Feather name="x" size={22} color={AppColors.textPrimary} />
            </Pressable>
          ),
        })}
      />
    </Stack.Navigator>
  );
}
