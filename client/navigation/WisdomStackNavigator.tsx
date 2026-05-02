import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import WisdomScreen from "@/screens/WisdomScreen";
import JournalScreen from "@/screens/JournalScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type WisdomStackParamList = {
  Wisdom: undefined;
  Journal:
    | {
        sessionLength?: number;
        locationName?: string;
        locationId?: string;
      }
    | undefined;
};

const Stack = createNativeStackNavigator<WisdomStackParamList>();

export default function WisdomStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Wisdom"
        component={WisdomScreen}
        options={{ headerTitle: "Sacred Wisdom" }}
      />
      <Stack.Screen
        name="Journal"
        component={JournalScreen}
        options={{ headerTitle: "My Journal" }}
      />
    </Stack.Navigator>
  );
}
