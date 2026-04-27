import React, { useState, useCallback } from "react";
import { View, StyleSheet, Image, Pressable, Dimensions } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useBottomTabBarHeight } from "@react-navigation/bottom-tabs";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { BlurView } from "expo-blur";
import { Feather } from "@expo/vector-icons";
import MaskedView from "@react-native-masked-view/masked-view";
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
import { AppColors, Spacing, BorderRadius } from "@/constants/theme";
import type { RootStackParamList } from "@/navigation/RootStackNavigator";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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
  const tabBarHeight = useBottomTabBarHeight();
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();

  const [selectedDuration, setSelectedDuration] = useState<number | null>(null);

  const playButtonScale = useSharedValue(1);
  const glowScale = useSharedValue(1);
  const glow2Scale = useSharedValue(1);
  const ringRotation = useSharedValue(0);
  const ring2Rotation = useSharedValue(0);
  const floatY = useSharedValue(0);
  const swirlRotation = useSharedValue(0);
  const shimmerX = useSharedValue(-SCREEN_WIDTH);

  React.useEffect(() => {
    glowScale.value = withRepeat(
      withSequence(
        withTiming(1.18, { duration: 2500, easing: Easing.inOut(Easing.ease) }),
        withTiming(1, { duration: 2500, easing: Easing.inOut(Easing.ease) })
      ),
      -1,
      true
    );

    glow2Scale.value = withRepeat(
      withSequence(
        withTiming(1.0, { duration: 2000, easing: Easing.inOut(Easing.ease) }),
        withTiming(1.22, { duration: 3000, easing: Easing.inOut(Easing.ease) })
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

  const glowAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glowScale.value }],
  }));

  const glow2AnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: glow2Scale.value }],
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

      {/* Fixed logo — outside ScrollView so it never scrolls away */}
      <View style={styles.logoArea}>
        <Animated.View style={[styles.symbolContainer, floatAnimatedStyle]}>
          {/* Outer diffuse glow — second layer */}
          <Animated.View style={[styles.glowCircleOuter, glow2AnimatedStyle]} />
          {/* Inner core glow — first layer */}
          <Animated.View style={[styles.glowCircle, glowAnimatedStyle]} />
          <Animated.View style={[styles.orbitRing, ringAnimatedStyle]} />
          <Animated.View style={[styles.orbitRing2, ring2AnimatedStyle]} />
          <Image
            source={require("../assets/shiva-symbol.png")}
            style={styles.shivaSymbol}
            resizeMode="contain"
          />
        </Animated.View>
      </View>

      {/* Scrollable content below the fixed logo */}
      <View
        style={[
          styles.contentArea,
          { paddingBottom: tabBarHeight + Spacing.xl },
        ]}
      >
        <ThemedText style={styles.subtitleText}>
          Begin your sacred journey
        </ThemedText>

        <View style={styles.metallicTitleWrapper}>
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
          <View style={styles.metallicGlowBack} pointerEvents="none" />
        </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050508",
  },
  logoArea: {
    height: 170,
    justifyContent: "center",
    alignItems: "center",
    marginTop: Spacing.sm,
  },
  symbolContainer: {
    width: 170,
    height: 170,
    justifyContent: "center",
    alignItems: "center",
  },
  glowCircleOuter: {
    position: "absolute",
    width: 270,
    height: 270,
    borderRadius: 135,
    backgroundColor: "rgba(123, 95, 255, 0.07)",
    shadowColor: "#7B5FFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 40,
    elevation: 0,
  },
  glowCircle: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "#FFFFFF",
    opacity: 0.11,
    shadowColor: "#FFFFFF",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.9,
    shadowRadius: 44,
    elevation: 20,
  },
  orbitRing: {
    position: "absolute",
    width: 190,
    height: 190,
    borderRadius: 95,
  },
  orbitRing2: {
    position: "absolute",
    width: 220,
    height: 220,
    borderRadius: 110,
  },
  shivaSymbol: {
    width: 138,
    height: 138,
    borderRadius: 69,
  },
  contentArea: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: Spacing.lg,
    justifyContent: "flex-start",
  },
  subtitleText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.48)",
    textAlign: "center",
    marginBottom: Spacing.sm,
    fontStyle: "italic",
    letterSpacing: 0.5,
  },
  metallicTitleWrapper: {
    alignItems: "center",
    marginBottom: Spacing.sm,
    position: "relative",
  },
  maskedView: {
    height: 48,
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
    fontSize: 30,
    fontWeight: "800",
    textAlign: "center",
    letterSpacing: 2,
    color: "#FFFFFF",
  },
  mantraGradient: {
    width: SCREEN_WIDTH - Spacing.lg * 2,
    height: 48,
  },
  shimmerOverlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    width: 80,
  },
  metallicGlowBack: {
    position: "absolute",
    top: 8,
    left: "10%",
    right: "10%",
    height: 18,
    borderRadius: 9,
    backgroundColor: "rgba(212, 168, 67, 0.15)",
    shadowColor: "#D4A843",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5,
    shadowRadius: 14,
    elevation: 0,
  },
  playButton: {
    borderRadius: 36,
    overflow: "hidden",
    marginBottom: Spacing.md,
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
    color: "rgba(255,255,255,0.5)",
    marginBottom: Spacing.sm,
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
    borderColor: "rgba(255, 255, 255, 0.4)",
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
    backgroundColor: "rgba(255, 255, 255, 0.20)",
    borderRadius: 24,
  },
  presetChipInnerSelected: {
    backgroundColor: "rgba(123, 95, 255, 0.28)",
  },
  presetText: {
    fontSize: 13,
    color: "rgba(255,255,255,0.72)",
    fontWeight: "500",
    textAlign: "center",
  },
  presetTextSelected: {
    color: "#C4B0FF",
    fontWeight: "700",
  },
});
