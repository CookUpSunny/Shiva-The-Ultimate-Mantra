import React from "react";
import { Pressable } from "react-native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";

import MeditateScreen from "@/screens/MeditateScreen";
import { HeaderTitle } from "@/components/HeaderTitle";
import { useScreenOptions } from "@/hooks/useScreenOptions";
import { AppColors } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

export type MeditateStackParamList = {
  Meditate: undefined;
};

const Stack = createNativeStackNavigator<MeditateStackParamList>();

function SettingsButton() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  return (
    <Pressable 
      onPress={() => navigation.navigate("Settings")}
      style={{ padding: 8 }}
    >
      <Feather name="settings" size={22} color={AppColors.textSecondary} />
    </Pressable>
  );
}

export default function MeditateStackNavigator() {
  const screenOptions = useScreenOptions();

  return (
    <Stack.Navigator screenOptions={screenOptions}>
      <Stack.Screen
        name="Meditate"
        component={MeditateScreen}
        options={{
          headerTitle: () => <HeaderTitle title="Shiva Meditation" />,
          headerRight: () => <SettingsButton />,
        }}
      />
    </Stack.Navigator>
  );
}
