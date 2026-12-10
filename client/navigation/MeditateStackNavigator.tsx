import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import MeditateScreen from "@/screens/MeditateScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type MeditateStackParamList = {
  Meditate: undefined;
};

const Stack = createNativeStackNavigator<MeditateStackParamList>();

export default function MeditateStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Meditate"
        component={MeditateScreen}
        options={{
          // The Meditate screen draws its own top bar (premium + settings) over the artwork.
          headerShown: false,
          contentStyle: { backgroundColor: "#07050D" },
        }}
      />
    </Stack.Navigator>
  );
}
