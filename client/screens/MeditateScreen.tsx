import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, Pressable, Dimensions } from "react-native";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import NativeMaskedView from "@react-native-masked-view/masked-view";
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
import { Spacing } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

// The package's declaration still references React Native's removed NativeMethods type.
const MaskedView = NativeMaskedView as unknown as React.ComponentType<
  React.ComponentProps<typeof View> & { maskElement: React.ReactElement }
>;

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");
const RAY_LENGTH = Math.sqrt(SCREEN_WIDTH ** 2 + SCREEN_HEIGHT ** 2) * 1.1;

const RAY_ANGLES = [0, 20, 40, 60, 80, 100, 120, 140, 160];

const TIMER_PRESETS = [
  { label: "5 min", value: 5 },
  { label: "10 min", value: 10 },
  { label: "15 min", value: 15 },
  { label: "20 min", value: 20 },
  { label: "60 min", value: 60 },
];

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export default function MeditateScreen() {
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

  const playButtonScale = useSharedValue(1);
  const raysRotation = useSharedValue(0);
  const rays2Rotation = useSharedValue(0);
  const floatY = useSharedValue(0);
  const swirlRotation = useSharedValue(0);
  const shimmerX = useSharedValue(-SCREEN_WIDTH);
  const raysOpacity = useSharedValue(0);

  React.useEffect(() => {
    // Fade rays in
    raysOpacity.value = withTiming(1, { duration: 1800 });

    // Slow clockwise spin
    raysRotation.value = withRepeat(
      withTiming(360, { duration: 9000, easing: Easing.linear }),
      -1,
      false
    );

    // Slightly faster counter spin for second layer
    rays2Rotation.value = withRepeat(
      withTiming(-360, { duration: 6000, easing: Easing.linear }),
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

    swirlRotation.value = withRepeat(
      withTiming(360, { duration: 2800, easing: Easing.linear }),
      -1,
      false
    );

    const runShimmer = () => {
      shimmerX.value = -SCREEN_WIDTH;
      shimmerX.value = withTiming(SCREEN_WIDTH, { duration: 1800, easing: Easing.inOut(Easing.ease) });
    };
    runShimmer();
    const shimmerInterval = setInterval(runShimmer, 3500);
    return () => clearInterval(shimmerInterval);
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

  const raysAnimatedStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.value,
    transform: [{ rotate: `${raysRotation.value}deg` }],
  }));

  const rays2AnimatedStyle = useAnimatedStyle(() => ({
    opacity: raysOpacity.value * 0.6,
    transform: [{ rotate: `${rays2Rotation.value}deg` }],
  }));

  const floatAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: floatY.value }],
  }));

  const swirlStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${swirlRotation.value}deg` }],
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: shimmerX.value }],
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

      {/* Primary spinning ray layer */}
      <Animated.View style={[styles.raysContainer, raysAnimatedStyle]} pointerEvents="none">
        {RAY_ANGLES.map((angle) => (
          <View key={`r1-${angle}`} style={[styles.rayWrapper, { transform: [{ rotate: `${angle}deg` }] }]}>
            <LinearGradient
              colors={["transparent", "rgba(140,100,255,0.14)", "rgba(180,140,255,0.28)", "rgba(220,190,255,0.16)", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={[styles.ray]}
            />
          </View>
        ))}
      </Animated.View>

      {/* Counter-spinning second ray layer — offset angles */}
      <Animated.View style={[styles.raysContainer, rays2AnimatedStyle]} pointerEvents="none">
        {RAY_ANGLES.map((angle) => (
          <View key={`r2-${angle}`} style={[styles.rayWrapper, { transform: [{ rotate: `${angle + 10}deg` }] }]}>
            <LinearGradient
              colors={["transparent", "rgba(90,70,220,0.10)", "rgba(120,200,255,0.20)", "rgba(90,70,220,0.10)", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={[styles.ray]}
            />
          </View>
        ))}
      </Animated.View>

      {/* Top spacer pushes content to lower portion of screen */}
      <View style={styles.topSpacer} />
      <View style={styles.centerColumn}>

        {/* Logo — clean, no local glow rings */}
        <Animated.View style={[styles.symbolContainer, floatAnimatedStyle]}>
          <Image
            source={require("../assets/shiva-symbol.png")}
            style={styles.shivaSymbol}
            resizeMode="contain"
          />
        </Animated.View>

        <ThemedText style={styles.subtitleText}>
          Begin your sacred journey
        </ThemedText>

        {/* Metallic shimmer title */}
        <View style={styles.metallicTitleWrapper}>
          {/* Per-letter gold glow — same text, absolutely positioned behind */}
          <ThemedText style={styles.glowText} pointerEvents="none">Shiva Meditation</ThemedText>
          <MaskedView
            style={styles.maskedView}
            maskElement={
              <View style={styles.maskContainer}>
                <ThemedText style={styles.mantraTextMask}>Shiva Meditation</ThemedText>
              </View>
            }
          >
            <LinearGradient
              colors={["#8A8A9A", "#FFFFFF", "#D4A843", "#FFFFFF", "#C0C0D8", "#FFE5A0", "#FFFFFF", "#9090AA"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.mantraGradient}
            />
          </MaskedView>
          <Animated.View style={[styles.shimmerOverlay, shimmerStyle]} pointerEvents="none">
            <LinearGradient
              colors={["transparent", "rgba(255,255,255,0.55)", "transparent"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={StyleSheet.absoluteFill}
            />
          </Animated.View>
        </View>

        {/* Play button */}
        <AnimatedPressable
          onPress={handlePlayPress}
          onPressIn={handlePressIn}
          onPressOut={handlePressOut}
          style={[styles.playButton, playButtonAnimatedStyle]}
          testID="button-play-mantra"
        >
          <BlurView intensity={20} tint="dark" style={styles.playButtonBlur}>
            <View style={styles.playButtonInner}>
              <LinearGradient
                colors={["#3A1A88", "#1A3AAA", "#5A20CC"]}
                style={StyleSheet.absoluteFill}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
              />
              <Animated.View style={[styles.swirlContainer, swirlStyle]}>
                <LinearGradient
                  colors={["transparent", "rgba(160,120,255,0.55)", "rgba(100,180,255,0.45)", "transparent", "rgba(200,160,255,0.3)", "transparent"]}
                  style={styles.swirlGradient}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                />
              </Animated.View>
              <Animated.View style={[styles.swirlContainer2, { transform: [{ rotate: `${swirlRotation.value * 0.6}deg` }] }]}>
                <LinearGradient
                  colors={["transparent", "rgba(80,140,255,0.35)", "transparent", "rgba(180,100,255,0.3)", "transparent"]}
                  style={styles.swirlGradient}
                  start={{ x: 1, y: 0 }}
                  end={{ x: 0, y: 1 }}
                />
              </Animated.View>
              <Feather name="play" size={26} color="#FFFFFF" style={styles.playIcon} />
              <ThemedText style={styles.playButtonText}>Play Mantra</ThemedText>
            </View>
          </BlurView>
        </AnimatedPressable>

        <ThemedText style={styles.durationLabel}>
          {selectedDuration ? `${selectedDuration} minute session` : "Choose duration or play freely"}
        </ThemedText>

        {/* Preset chips */}
        <View style={styles.presetsContainer}>
          {TIMER_PRESETS.map((preset, index) => {
            const isSelected = selectedDuration === preset.value;
            const diagonalOffset = (index - 2) * 12;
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

      </View>
      <View style={{ height: tabBarHeight + Spacing.xl }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050508",
  },
  raysContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: "center",
    justifyContent: "center",
  },
  rayWrapper: {
    position: "absolute",
    alignItems: "center",
    justifyContent: "center",
  },
  ray: {
    width: 28,
    height: RAY_LENGTH,
  },
  topSpacer: {
    flex: 1,
  },
  centerColumn: {
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    gap: Spacing.md,
  },
  symbolContainer: {
    width: 130,
    height: 130,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: Spacing.xs,
  },
  shivaSymbol: {
    width: 130,
    height: 130,
    borderRadius: 65,
  },
  subtitleText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.45)",
    textAlign: "center",
    fontStyle: "italic",
    letterSpacing: 0.5,
  },
  metallicTitleWrapper: {
    alignItems: "center",
    position: "relative",
    height: 50,
    justifyContent: "center",
  },
  maskedView: {
    height: 50,
    width: SCREEN_WIDTH - Spacing.lg * 2,
    alignItems: "center",
    justifyContent: "center",
  },
  maskContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "transparent",
  },
  mantraTextMask: {
    fontSize: 29,
    lineHeight: 40,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 2,
    color: "#FFFFFF",
  },
  mantraGradient: {
    width: SCREEN_WIDTH - Spacing.lg * 2,
    height: 50,
  },
  shimmerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 80,
  },
  glowText: {
    position: "absolute",
    fontSize: 29,
    lineHeight: 40,
    fontWeight: "800",
    letterSpacing: 2,
    textAlign: "center",
    color: "rgba(255, 215, 0, 0.75)",
    textShadowColor: "#FFD700",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 20,
  },
  playButton: {
    borderRadius: 36,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: "rgba(180, 140, 255, 0.5)",
    shadowColor: "#7B5FFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.75,
    shadowRadius: 26,
    elevation: 14,
  },
  playButtonBlur: {
    borderRadius: 36,
    overflow: "hidden",
  },
  playButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: Spacing.md,
    paddingHorizontal: Spacing["3xl"],
    overflow: "hidden",
    position: "relative",
  },
  swirlContainer: {
    position: "absolute",
    width: 300,
    height: 300,
    top: -100,
    left: -80,
  },
  swirlContainer2: {
    position: "absolute",
    width: 300,
    height: 300,
    top: -100,
    left: -80,
  },
  swirlGradient: {
    width: 300,
    height: 300,
  },
  playIcon: {
    marginRight: Spacing.sm,
    marginLeft: -4,
    zIndex: 2,
  },
  playButtonText: {
    fontSize: 17,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.5,
    zIndex: 2,
  },
  durationLabel: {
    fontSize: 12,
    color: "rgba(255,255,255,0.48)",
  },
  presetsContainer: {
    width: "100%",
    alignItems: "center",
    gap: Spacing.xs,
  },
  presetRow: {
    width: "100%",
    alignItems: "center",
  },
  presetChipWrapper: {
    borderRadius: 24,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.38)",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 3,
  },
  presetChipBlur: {
    borderRadius: 24,
  },
  presetChipSelected: {
    borderWidth: 0,
  },
  presetChipInner: {
    paddingVertical: 6,
    paddingHorizontal: Spacing.xl,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    borderRadius: 24,
  },
  presetChipInnerSelected: {
    backgroundColor: "rgba(123, 95, 255, 0.28)",
  },
  presetText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.70)",
    fontWeight: "500",
    textAlign: "center",
  },
  presetTextSelected: {
    color: "#C4B0FF",
    fontWeight: "700",
  },
});
