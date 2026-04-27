import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Platform, StyleSheet } from "react-native";

import MeditateStackNavigator from "@/navigation/MeditateStackNavigator";
import ProgressStackNavigator from "@/navigation/ProgressStackNavigator";
import WisdomStackNavigator from "@/navigation/WisdomStackNavigator";
import { AppColors } from "@/constants/theme";

export type MainTabParamList = {
  ProgressTab: undefined;
  MeditateTab: undefined;
  WisdomTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="MeditateTab"
      screenOptions={{
        tabBarActiveTintColor: "#FFD580",
        tabBarInactiveTintColor: "rgba(255,255,255,0.45)",
        tabBarStyle: {
          position: "absolute",
          backgroundColor: Platform.select({
            ios: "transparent",
            android: "rgba(8, 8, 16, 0.92)",
          }),
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.08)",
          elevation: 0,
          paddingBottom: 16,
          paddingTop: 8,
          height: 80,
        },
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView
              intensity={60}
              tint="dark"
              style={StyleSheet.absoluteFill}
            />
          ) : null,
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="ProgressTab"
        component={ProgressStackNavigator}
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size }) => (
            <Feather name="trending-up" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MeditateTab"
        component={MeditateStackNavigator}
        options={{
          title: "Meditate",
          tabBarIcon: ({ color, size }) => (
            <Feather name="sun" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="WisdomTab"
        component={WisdomStackNavigator}
        options={{
          title: "Wisdom",
          tabBarIcon: ({ color, size }) => (
            <Feather name="book-open" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
