import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import ProgressScreen from "@/screens/ProgressScreen";
import ChallengeScreen from "@/screens/ChallengeScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type ProgressStackParamList = {
  Progress: undefined;
  Challenge: undefined;
};

const Stack = createNativeStackNavigator<ProgressStackParamList>();

export default function ProgressStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Progress"
        component={ProgressScreen}
        options={{
          headerTitle: "Your Journey",
          // Let the vision film run up behind the title, with no bar edge.
          headerBlurEffect: undefined,
          headerStyle: { backgroundColor: "transparent" },
          headerShadowVisible: false,
        }}
      />
      <Stack.Screen
        name="Challenge"
        component={ChallengeScreen}
        options={{ headerTitle: "28 Day Challenge" }}
      />
    </Stack.Navigator>
  );
}
