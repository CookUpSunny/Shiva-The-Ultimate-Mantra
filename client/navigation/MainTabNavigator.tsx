import React from "react";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { DivineTabBar } from "@/components/divine/DivineTabBar";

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
      tabBar={(props) => <DivineTabBar {...props} />}
      screenOptions={{ headerShown: false }}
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
