import React from "react";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import SacredLocationsScreen from "@/screens/SacredLocationsScreen";
import LocationDetailScreen from "@/screens/LocationDetailScreen";
import { useScreenOptions } from "@/hooks/useScreenOptions";

export type SacredLocationsStackParamList = {
  SacredLocations: undefined;
  LocationDetail: { id: string };
};

const Stack = createNativeStackNavigator<SacredLocationsStackParamList>();

export default function SacredLocationsStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="SacredLocations"
        component={SacredLocationsScreen}
        options={{ headerTitle: "Sacred Locations" }}
      />
      <Stack.Screen
        name="LocationDetail"
        component={LocationDetailScreen}
        options={{ headerTitle: "" }}
      />
    </Stack.Navigator>
  );
}
