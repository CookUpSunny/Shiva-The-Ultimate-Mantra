import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, Pressable, ScrollView } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useHeaderHeight } from "@react-navigation/elements";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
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
  const ringRotation = useSharedValue(0);
  const ring2Rotation = useSharedValue(0);
  const floatY = useSharedValue(0);

  React.useEffect(() => {
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    ringRotation.value = withRepeat(
      withTiming(360, { duration: 9000, easing: Easing.linear }),
      -1,
      false
    );

    ring2Rotation.value = withRepeat(
      withTiming(-360, { duration: 13000, easing: Easing.linear }),
      -1,
      false
    );

    floatY.value = withRepeat(
      withSequence(
        withTiming(-8, { duration: 3000, easing: Easing.inOut(Easing.ease) }),
        withTiming(0, { duration: 3000, easing: Easing.inOut(Easing.ease) })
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

  const ringAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ringRotation.value}deg` }],
  }));

  const ring2AnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${ring2Rotation.value}deg` }],
  }));

  const floatAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const handlePressIn = () => { playButtonScale.value = withSpring(0.95); };
  const handlePressOut = () => { playButtonScale.value = withSpring(1); };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={["#050508", "#0A0A14", "#0F0A1E", "#180C28"]}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.3, y: 0 }}
        end={{ x: 0.7, y: 1 }}
      />

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: headerHeight + Spacing["4xl"] + 40,
            paddingBottom: tabBarHeight + Spacing["3xl"],
          },
        ]}
        scrollIndicatorInsets={{ bottom: insets.bottom }}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.symbolContainer, floatAnimatedStyle]}>
          <Animated.View style={[styles.glowCircle, glowAnimatedStyle]} />
          <Animated.View style={[styles.orbitRing, ringAnimatedStyle]} />
          <Animated.View style={[styles.orbitRing2, ring2AnimatedStyle]} />
          <Image
            source={require("../assets/shiva-symbol.png")}
            style={styles.shivaSymbol}
            resizeMode="contain"
          />
        </Animated.View>

        <ThemedText style={styles.mantraText}>Shiva Meditation</ThemedText>
        <ThemedText style={styles.subtitleText}>
          Begin your sacred journey
        </ThemedText>

        <AnimatedPressable
          onPress={handlePlayPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.playButton, playButtonAnimatedStyle]}
          testID="button-play-mantra"
        >
          <BlurView intensity={30} tint="light" style={styles.playButtonBlur}>
            <View style={styles.playButtonInner}>
              <LinearGradient
                colors={["rgba(232, 117, 26, 0.85)", "rgba(212, 106, 21, 0.9)"]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <Feather name="play" size={28} color="#FFFFFF" style={styles.playIcon} />
              <ThemedText style={styles.playButtonText}>Play Mantra</ThemedText>
            </View>
          </BlurView>
        </AnimatedPressable>

        <ThemedText style={styles.durationLabel}>
          {selectedDuration ? `${selectedDuration} minute session` : "Choose duration or play freely"}
        </ThemedText>

        <View style={styles.presetsContainer}>
          {TIMER_PRESETS.map((preset, index) => {
            const isSelected = selectedDuration === preset.value;
            const diagonalOffset = (index - 2) * 18;
            return (
              <View key={preset.value} style={[styles.presetRow, { marginLeft: diagonalOffset > 0 ? diagonalOffset : 0, marginRight: diagonalOffset < 0 ? -diagonalOffset : 0 }]}>
                <Pressable
                  onPress={() => handlePresetPress(preset.value)}
                  style={styles.presetChipWrapper}
                  testID={`button-duration-${preset.value}`}
                >
                  <BlurView
                    intensity={isSelected ? 50 : 30}
                    tint="light"
                    style={[styles.presetChipBlur, isSelected ? styles.presetChipSelected : null]}
                  >
                    <View style={[styles.presetChipInner, isSelected ? styles.presetChipInnerSelected : null]}>
                      <ThemedText style={[styles.presetText, isSelected ? styles.presetTextSelected : null]}>
                        {preset.label}
                      </ThemedText>
                    </View>
                  </BlurView>
                </Pressable>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050508",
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
    backgroundColor: AppColors.gold,
    opacity: 0.3,
    shadowColor: AppColors.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 40,
    elevation: 20,
  },
  orbitRing: {
    position: "absolute",
    width: 210,
    height: 210,
    borderRadius: 105,
    borderWidth: 1.5,
    borderColor: "rgba(212, 168, 67, 0.45)",
    borderStyle: "dashed",
  },
  orbitRing2: {
    position: "absolute",
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1,
    borderColor: "rgba(232, 117, 26, 0.25)",
    borderStyle: "dashed",
  },
  shivaSymbol: {
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  mantraText: {
    fontSize: 26,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: Spacing.sm,
    letterSpacing: 1,
    textShadowColor: "rgba(212, 168, 67, 0.5)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
  subtitleText: {
    fontSize: 16,
    color: "rgba(255,255,255,0.6)",
    textAlign: "center",
    marginBottom: Spacing["4xl"],
    fontStyle: "italic",
  },
  playButton: {
    borderRadius: 40,
    overflow: "hidden",
    marginBottom: Spacing["2xl"],
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.5)",
    shadowColor: AppColors.saffron,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 10,
  },
  playButtonBlur: {
    borderRadius: 40,
    overflow: "hidden",
  },
  playButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.lg,
    paddingHorizontal: Spacing["4xl"],
    overflow: "hidden",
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
    color: "rgba(255,255,255,0.55)",
    marginBottom: Spacing.lg,
  },
  presetsContainer: {
    width: "100%",
    alignItems: "center",
    gap: Spacing.sm,
  },
  presetRow: {
    width: "100%",
    alignItems: "center",
  },
  presetChipWrapper: {
    borderRadius: 28,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.45)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  presetChipBlur: {
    borderRadius: 28,
  },
  presetChipSelected: {
    borderWidth: 0,
  },
  presetChipInner: {
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing["2xl"],
    backgroundColor: "rgba(255, 255, 255, 0.22)",
    borderRadius: 28,
  },
  presetChipInnerSelected: {
    backgroundColor: "rgba(232, 117, 26, 0.18)",
  },
  presetText: {
    fontSize: 15,
    color: "rgba(255,255,255,0.75)",
    fontWeight: "500",
    textAlign: "center",
  },
  presetTextSelected: {
    color: "#FFD580",
    fontWeight: "700",
  },
});
