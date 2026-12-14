import React from "react";
import { Easing } from "react-native";
import {
  createBottomTabNavigator,
  type BottomTabNavigationOptions,
} from "@react-navigation/bottom-tabs";
import { Feather } from "@expo/vector-icons";
import { DivineTabBar } from "@/components/divine/DivineTabBar";
import { MeditatorIcon, NodeSpiralIcon } from "@/components/divine/TabIcons";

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

// Pages glide: the new tab drifts in from the side it was chosen on while
// it fades up, and the old one drifts away and settles back slightly.
const GLIDE: BottomTabNavigationOptions = {
  headerShown: false,
  animation: "shift",
  transitionSpec: {
    animation: "timing",
    config: { duration: 340, easing: Easing.bezier(0.22, 1, 0.36, 1) },
  },
  sceneStyleInterpolator: ({ current }) => ({
    sceneStyle: {
      opacity: current.progress.interpolate({
        inputRange: [-1, -0.5, 0, 0.5, 1],
        outputRange: [0, 0.3, 1, 0.3, 0],
      }),
      transform: [
        {
          translateX: current.progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [-48, 0, 48],
          }),
        },
        {
          scale: current.progress.interpolate({
            inputRange: [-1, 0, 1],
            outputRange: [0.97, 1, 0.97],
          }),
        },
      ],
    },
  }),
};

export default function MainTabNavigator() {
  return (
    <Tab.Navigator
      initialRouteName="MeditateTab"
      tabBar={(props) => <DivineTabBar {...props} />}
      screenOptions={GLIDE}
    >
      <Tab.Screen
        name="ProgressTab"
        component={ProgressStackNavigator}
        options={{
          title: "Progress",
          tabBarIcon: ({ color, size }) => (
            <NodeSpiralIcon size={size + 2} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="MeditateTab"
        component={MeditateStackNavigator}
        options={{
          title: "Meditate",
          tabBarIcon: ({ color, size }) => (
            <MeditatorIcon size={size + 2} color={color} />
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
