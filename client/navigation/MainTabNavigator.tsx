import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";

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
        tabBarActiveTintColor: "#FFD580",
        tabBarInactiveTintColor: "rgba(255,255,255,0.80)",
        tabBarStyle: {
          backgroundColor: "rgb(12, 12, 22)",
          borderTopWidth: 1,
          borderTopColor: "rgba(255,255,255,0.10)",
          elevation: 0,
          paddingBottom: 16,
          paddingTop: 8,
          height: 80,
        },
        tabBarBackground: undefined,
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
