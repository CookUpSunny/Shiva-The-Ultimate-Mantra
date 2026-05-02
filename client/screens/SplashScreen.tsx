import React, { useEffect } from "react";
import { View, StyleSheet, Image, Dimensions } from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withDelay,
  withSequence,
  withRepeat,
  Easing,
  runOnJS,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";

import { ThemedText } from "@/components/ThemedText";

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get("window");

interface SplashScreenProps {
  onAnimationComplete: () => void;
}

export default function SplashScreen({ onAnimationComplete }: SplashScreenProps) {
  const imageOpacity = useSharedValue(0);
  const imageScale = useSharedValue(1.08);
  const textOpacity = useSharedValue(0);
  const overlayOpacity = useSharedValue(0.55);
  const shimmerOpacity = useSharedValue(0);
  const fadeOut = useSharedValue(1);
  const hasCompleted = React.useRef(false);

  const triggerHaptic = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const completeAnimation = () => {
    if (hasCompleted.current) return;
    hasCompleted.current = true;
    onAnimationComplete();
  };

  // Guaranteed minimum display time — Reanimated callbacks can be unreliable on web
  useEffect(() => {
    const timer = setTimeout(completeAnimation, 5000);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    // Fade image in quickly
    imageOpacity.value = withTiming(1, { duration: 1200, easing: Easing.out(Easing.cubic) });

    // Slow Ken Burns until 4.4s, then hyper-zoom blast
    imageScale.value = withSequence(
      withTiming(1.0, { duration: 4400, easing: Easing.out(Easing.quad) }),
      withTiming(5.5, { duration: 480, easing: Easing.in(Easing.cubic) })
    );

    overlayOpacity.value = withSequence(
      withTiming(0.55, { duration: 0 }),
      withDelay(600, withTiming(0.2, { duration: 1000, easing: Easing.out(Easing.cubic) }))
    );

    textOpacity.value = withDelay(
      1000,
      withTiming(1, { duration: 800, easing: Easing.out(Easing.cubic) }, () => {
        runOnJS(triggerHaptic)();
      })
    );

    shimmerOpacity.value = withDelay(
      1600,
      withRepeat(
        withSequence(
          withTiming(0.5, { duration: 1400, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.15, { duration: 1400, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );

    // At 4.4s: fade everything out as the zoom rockets in
    fadeOut.value = withDelay(
      4400,
      withTiming(0, { duration: 480, easing: Easing.in(Easing.cubic) }, () => {
        runOnJS(completeAnimation)();
      })
    );
  }, []);

  const imageStyle = useAnimatedStyle(() => ({
    opacity: imageOpacity.value * fadeOut.value,
    transform: [{ scale: imageScale.value }],
  }));

  const overlayStyle = useAnimatedStyle(() => ({
    opacity: overlayOpacity.value * fadeOut.value,
  }));

  const shimmerStyle = useAnimatedStyle(() => ({
    opacity: shimmerOpacity.value * fadeOut.value,
  }));

  const textStyle = useAnimatedStyle(() => ({
    opacity: textOpacity.value * fadeOut.value,
  }));

  return (
    <View style={styles.container}>
      <Animated.Image
        source={require("../assets/shiva-cosmic-splash.png")}
        style={[styles.image, imageStyle]}
        resizeMode="cover"
      />

      <Animated.View style={[styles.darkOverlay, overlayStyle]} />

      <Animated.View style={[styles.shimmerOverlay, shimmerStyle]} />

      <Animated.View style={[styles.textContainer, textStyle]}>
        <ThemedText style={styles.title}>Shiva Meditation</ThemedText>
        <View style={styles.divider} />
        <ThemedText style={styles.subtitle}>Enter the Sacred Sanctuary</ThemedText>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#050510",
    overflow: "hidden",
  },
  image: {
    position: "absolute",
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    top: 0,
    left: 0,
  },
  darkOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#000000",
  },
  shimmerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(100, 60, 200, 0.18)",
  },
  textContainer: {
    position: "absolute",
    bottom: 90,
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
    letterSpacing: 3,
    textShadowColor: "rgba(160, 100, 255, 0.9)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 24,
  },
  divider: {
    width: 60,
    height: 1.5,
    backgroundColor: "rgba(180, 140, 255, 0.6)",
    marginVertical: 10,
    borderRadius: 2,
  },
  subtitle: {
    fontSize: 15,
    color: "rgba(200, 170, 255, 0.9)",
    textAlign: "center",
    fontStyle: "italic",
    letterSpacing: 3,
    textShadowColor: "rgba(140, 80, 255, 0.6)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 12,
  },
});
