import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { Platform, StyleSheet } from "react-native";
import { BlurView } from "expo-blur";

import MeditateStackNavigator from "@/navigation/MeditateStackNavigator";
import ProgressStackNavigator from "@/navigation/ProgressStackNavigator";
import WisdomStackNavigator from "@/navigation/WisdomStackNavigator";
import GalleryStackNavigator from "@/navigation/GalleryStackNavigator";
import SacredLocationsStackNavigator from "@/navigation/SacredLocationsStackNavigator";

export type MainTabParamList = {
  ProgressTab: undefined;
  MeditateTab: undefined;
  WisdomTab: undefined;
  GalleryTab: undefined;
  SacredTab: undefined;
};

const Tab = createBottomTabNavigator<MainTabParamList>();

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="MeditateTab"
      screenOptions={{
        tabBarActiveTintColor: "#F2C26B",
        tabBarInactiveTintColor: "rgba(255,240,215,0.55)",
        // No fixed height: React Navigation adds the home-indicator inset
        // itself, so labels are never pushed under it on Face ID iPhones.
        tabBarStyle: {
          position: "absolute",
          backgroundColor:
            Platform.OS === "ios" ? "transparent" : "rgba(7,5,13,0.94)",
          borderTopWidth: StyleSheet.hairlineWidth,
          borderTopColor: "rgba(242,194,107,0.28)",
          elevation: 0,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: "600",
          letterSpacing: 0.3,
        },
        tabBarAllowFontScaling: false,
        tabBarBackground: () =>
          Platform.OS === "ios" ? (
            <BlurView
              intensity={60}
              tint="dark"
              style={[
                StyleSheet.absoluteFill,
                { backgroundColor: "rgba(7,5,13,0.55)" },
              ]}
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
      <Tab.Screen
        name="GalleryTab"
        component={GalleryStackNavigator}
        options={{
          title: "Gallery",
          tabBarIcon: ({ color, size }) => (
            <Feather name="image" size={size} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="SacredTab"
        component={SacredLocationsStackNavigator}
        options={{
          title: "Sacred",
          tabBarIcon: ({ color, size }) => (
            <Feather name="map-pin" size={size} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
}
