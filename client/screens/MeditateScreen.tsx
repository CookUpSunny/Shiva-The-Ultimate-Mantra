import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Feather } from "@expo/vector-icons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
  withTiming,
  Easing,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";
import { AppColors, Spacing, BorderRadius, Shadows } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const TIMER_PRESETS = [
  { label: "5 min", value: 5 },
  { label: "10 min", value: 10 },
  { label: "15 min", value: 15 },
  { label: "20 min", value: 20 },
  { label: "60 min", value: 60 },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function MeditateScreen() {
  const insets = useSafeAreaInsets();
  const headerHeight = useHeaderHeight();
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);
  
  const playButtonScale = useSharedValue(1);
  const glowScale = useSharedValue(1);

  React.useEffect(() => {
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.15, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2000, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );
  }, []);

  const handlePlayPress = useCallback(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate("ActiveMeditation", { duration: selectedDuration });
  }, [selectedDuration, navigation]);

  const handlePresetPress = useCallback((value: number) => {
    Haptics.selectionAsync();
    setSelectedDuration(prev => prev === value ? null : value);
  }, []);

  const playButtonAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: playButtonScale.value }],
  }));

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const handlePressIn = () => {
    playButtonScale.value = withSpring(0.95);
  };

  const handlePressOut = () => {
    playButtonScale.value = withSpring(1);
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[AppColors.deepBlue, AppColors.background, "#050810"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
      />

      <View style={styles.starsContainer}>
        {Array.from({ length: 20 }).map((_, i) => (
          <View
            key={i}
            style={[
              styles.star,
              {
                left: `${Math.random() * 100}%`,
                top: `${Math.random() * 100}%`,
                width: Math.random() * 2 + 1,
                height: Math.random() * 2 + 1,
                opacity: Math.random() * 0.4 + 0.2,
              },
            ]}
          />
        ))}
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing.xl,
            paddingBottom: tabBarHeight + Spacing["3xl"],
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.symbolContainer}>
          <Animated.View style={[styles.glowCircle, glowAnimatedStyle]} />
          <Image
            source={require("../assets/shiva-symbol.png")}
            style={styles.shivaSymbol}
            resizeMode="contain"
          />
        </View>

        <ThemedText style={styles.mantraText}>Shiva Meditation</ThemedText>
        <ThemedText style={styles.subtitleText}>
          Begin your sacred journey
        </ThemedText>

        <AnimatedPressable
          onPress={handlePlayPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.playButton, playButtonAnimatedStyle]}
        >
          <LinearGradient
            colors={[AppColors.saffron, "#E55A2B"]}
            style={styles.playButtonGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Feather name="play" size={32} color="#FFFFFF" style={styles.playIcon} />
            <ThemedText style={styles.playButtonText}>Play Mantra</ThemedText>
          </LinearGradient>
        </AnimatedPressable>

        <ThemedText style={styles.durationLabel}>
          {selectedDuration ? `${selectedDuration} minute session` : "Choose duration or play freely"}
        </ThemedText>

        <View style={styles.presetsContainer}>
          {TIMER_PRESETS.map((preset) => (
            <Pressable
              key={preset.value}
              onPress={() => handlePresetPress(preset.value)}
              style={[
                styles.presetChip,
                selectedDuration === preset.value && styles.presetChipSelected,
              ]}
            >
              <ThemedText
                style={[
                  styles.presetText,
                  selectedDuration === preset.value && styles.presetTextSelected,
                ]}
              >
                {preset.label}
              </ThemedText>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: AppColors.background,
  },
  starsContainer: {
    ...StyleSheet.absoluteFillObject,
  },
  star: {
    position: "absolute",
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
  },
  symbolContainer: {
    width: 200,
    height: 200,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing["2xl"],
  },
  glowCircle: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
    backgroundColor: AppColors.saffron,
    opacity: 0.35,
    shadowColor: AppColors.saffron,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 40,
    elevation: 20,
  },
  shivaSymbol: {
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  mantraText: {
    fontSize: 24,
    fontWeight: "600",
    color: AppColors.textPrimary,
    textAlign: "center",
    marginBottom: Spacing.sm,
    letterSpacing: 1,
  },
  subtitleText: {
    fontSize: 16,
    color: AppColors.textSecondary,
    textAlign: "center",
    marginBottom: Spacing["4xl"],
  },
  playButton: {
    borderRadius: BorderRadius.full,
    overflow: "hidden",
    ...Shadows.saffronGlow,
    marginBottom: Spacing["2xl"],
  },
  playButtonGradient: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["4xl"],
  },
  playIcon: {
    marginRight: Spacing.sm,
    marginLeft: -4,
  },
  playButtonText: {
    fontSize: 18,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
  },
  durationLabel: {
    fontSize: 14,
    color: AppColors.textSecondary,
    marginBottom: Spacing.lg,
  },
  presetsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    gap: Spacing.sm,
  },
  presetChip: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.full,
    backgroundColor: AppColors.surface,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  presetChipSelected: {
    backgroundColor: "rgba(255, 107, 53, 0.15)",
    borderColor: AppColors.saffron,
  },
  presetText: {
    fontSize: 14,
    color: AppColors.textSecondary,
    fontWeight: "500",
  },
  presetTextSelected: {
    color: AppColors.saffron,
  },
});
